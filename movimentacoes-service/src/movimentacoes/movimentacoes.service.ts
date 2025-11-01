import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Movimentacao } from "./entities/movimentacao.entity";
import { Produto } from "./entities/produto.entity";
import { Usuario } from "./entities/usuario.entity";
import { Unidade } from "./entities/unidade.entity";
import { CriarMovimentacaoDto } from "./dto/criar-movimentacao.dto";
import { RedisPublisher } from "./utils/redis-publisher.service";
import { Op } from "sequelize";
import { Sequelize } from "sequelize-typescript";

@Injectable()
export class MovimentacoesService {
  constructor(
    @InjectModel(Movimentacao)
    private movimentacaoModel: typeof Movimentacao,
    @InjectModel(Produto)
    private produtoModel: typeof Produto,
    @InjectModel(Usuario)
    private usuarioModel: typeof Usuario,
    @InjectModel(Unidade)
    private unidadeModel: typeof Unidade,
    private sequelize: Sequelize,
    private redisPublisher: RedisPublisher
  ) {}

  async criarMovimentacao(
    dto: CriarMovimentacaoDto,
    usuarioId: number,
    usuarioCargo: string,
    unidadePermitida?: number
  ) {
    const unidadeOrigemId = dto.unidade_origem_id || unidadePermitida;

    if (!unidadeOrigemId) {
      throw new BadRequestException("Unidade de origem não definida");
    }

    // Validação para TRANSFERENCIA
    if (dto.tipo === "TRANSFERENCIA") {
      if (!dto.unidade_destino_id) {
        throw new BadRequestException(
          "Para transferência, unidade_destino_id é obrigatório"
        );
      }
      if (unidadeOrigemId === dto.unidade_destino_id) {
        throw new BadRequestException(
          "Unidade de origem deve ser diferente da de destino"
        );
      }
    }

    // Verificação de permissão
    if (usuarioCargo !== "gerente" && unidadePermitida !== unidadeOrigemId) {
      throw new ForbiddenException(
        "Acesso negado: você só pode movimentar produtos da sua unidade"
      );
    }

    const transaction = await this.sequelize.transaction();

    try {
      // Validar existências
      const produto = await this.produtoModel.findByPk(dto.produto_id, {
        transaction,
      });
      if (!produto) {
        await transaction.rollback();
        throw new NotFoundException("Produto não encontrado");
      }

      const usuario = await this.usuarioModel.findByPk(usuarioId, {
        transaction,
      });
      if (!usuario) {
        await transaction.rollback();
        throw new NotFoundException("Usuário não encontrado");
      }

      const unidadeOrigem = await this.unidadeModel.findByPk(unidadeOrigemId, {
        transaction,
      });
      if (!unidadeOrigem) {
        await transaction.rollback();
        throw new NotFoundException("Unidade de origem não encontrada");
      }

      if (dto.tipo === "TRANSFERENCIA" && dto.unidade_destino_id) {
        const unidadeDestino = await this.unidadeModel.findByPk(
          dto.unidade_destino_id,
          { transaction }
        );
        if (!unidadeDestino) {
          await transaction.rollback();
          throw new NotFoundException("Unidade de destino não encontrada");
        }
      }

      // Validar estoque para SAIDA e TRANSFERENCIA
      if (dto.tipo === "SAIDA" && produto.quantidade_estoque < dto.quantidade) {
        await transaction.rollback();
        throw new BadRequestException({
          message: "Quantidade insuficiente em estoque para saída",
          estoque_atual: produto.quantidade_estoque,
          quantidade_solicitada: dto.quantidade,
        });
      }

      if (
        dto.tipo === "TRANSFERENCIA" &&
        produto.quantidade_estoque < dto.quantidade
      ) {
        await transaction.rollback();
        throw new BadRequestException({
          message: "Quantidade insuficiente em estoque para transferência",
          estoque_atual: produto.quantidade_estoque,
          quantidade_solicitada: dto.quantidade,
        });
      }

      // Criar movimentação
      const movimentacao = await this.movimentacaoModel.create(
        {
          tipo: dto.tipo,
          quantidade: dto.quantidade,
          observacao: dto.observacao,
          documento: dto.documento,
          produto_id: dto.produto_id,
          usuario_id: usuarioId,
          unidade_origem_id: unidadeOrigemId,
          unidade_destino_id: dto.unidade_destino_id,
          data_movimentacao: new Date(),
        } as any,
        { transaction }
      );

      // Atualizar estoque do produto
      let novaQuantidade = produto.quantidade_estoque;

      switch (dto.tipo) {
        case "ENTRADA":
          novaQuantidade += dto.quantidade;
          break;
        case "SAIDA":
          novaQuantidade -= dto.quantidade;
          break;
        case "AJUSTE":
          novaQuantidade = dto.quantidade;
          break;
        case "TRANSFERENCIA":
          novaQuantidade -= dto.quantidade;

          // Buscar ou criar produto na unidade destino
          const produtoDestino = await this.produtoModel.findOne({
            where: {
              nome: produto.nome,
              unidade_id: dto.unidade_destino_id,
              ativo: true,
            },
            transaction,
          });

          if (produtoDestino) {
            const novaQuantidadeDestino =
              produtoDestino.quantidade_estoque + dto.quantidade;
            await produtoDestino.update(
              {
                quantidade_estoque: novaQuantidadeDestino,
                ativo: true,
              },
              { transaction }
            );
          } else {
            await this.produtoModel.create(
              {
                nome: produto.nome,
                descricao: produto.descricao || null,
                codigo_barras: null,
                preco_custo: produto.preco_custo || 0,
                preco_venda: produto.preco_venda || 0,
                quantidade_estoque: dto.quantidade,
                quantidade_minima: produto.quantidade_minima || 1,
                data_validade: produto.data_validade || null,
                lote: produto.lote || null,
                localizacao: produto.localizacao || null,
                imagem_url: produto.imagem_url || null,
                ativo: true,
                statusProduto: "pendente",
                categoria_id: produto.categoria_id,
                unidade_id: dto.unidade_destino_id,
                usuario_id: usuarioId,
              } as any,
              { transaction }
            );
          }
          break;
      }

      await produto.update(
        {
          quantidade_estoque: Math.max(0, novaQuantidade),
          ativo: Math.max(0, novaQuantidade) > 0,
        },
        { transaction }
      );

      await transaction.commit();

      // 📤 PUBLICAR EVENTO NO REDIS PUB/SUB
      await this.redisPublisher.publicarEvento("movimentacoes:criada", {
        movimentacao_id: movimentacao.id,
        produto_id: dto.produto_id,
        tipo: dto.tipo,
        quantidade: dto.quantidade,
        unidade_origem_id: unidadeOrigemId,
        unidade_destino_id: dto.unidade_destino_id,
        timestamp: new Date().toISOString(),
      });

      return {
        message: "Movimentação criada com sucesso",
        movimentacao,
        estoque_atualizado: Math.max(0, novaQuantidade),
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async buscarMovimentacoes(
    produto_id?: number,
    tipo?: string,
    unidade_id?: number,
    data_inicio?: string,
    data_fim?: string,
    search?: string,
    page: number = 1,
    limit: number = 10,
    unidadePermitida?: number
  ) {
    const whereClause: any = {};

    if (produto_id) whereClause.produto_id = produto_id;
    if (tipo) whereClause.tipo = tipo;

    if (unidadePermitida !== null && unidadePermitida !== undefined) {
      whereClause[Op.or] = [
        { unidade_origem_id: unidadePermitida },
        { unidade_destino_id: unidadePermitida },
      ];
    } else if (unidade_id) {
      whereClause[Op.or] = [
        { unidade_origem_id: unidade_id },
        { unidade_destino_id: unidade_id },
      ];
    }

    if (data_inicio && data_fim) {
      whereClause.data_movimentacao = {
        [Op.between]: [data_inicio, data_fim],
      };
    }

    if (search && search.trim()) {
      const searchTerm = search.trim();
      whereClause[Op.or] = [
        ...(whereClause[Op.or] || []),
        { observacao: { [Op.iLike]: `%${searchTerm}%` } },
        { documento: { [Op.iLike]: `%${searchTerm}%` } },
      ];
    }

    const offset = (page - 1) * limit;

    const { count, rows: movimentacoes } =
      await this.movimentacaoModel.findAndCountAll({
        where: whereClause,
        order: [["data_movimentacao", "DESC"]],
        limit,
        offset,
      });

    return {
      movimentacoes,
      pagination: {
        current_page: page,
        total_pages: Math.ceil(count / limit),
        total_items: count,
        items_per_page: limit,
      },
    };
  }

  async buscarMovimentacaoPorId(id: number) {
    const movimentacao = await this.movimentacaoModel.findByPk(id);

    if (!movimentacao) {
      throw new NotFoundException("Movimentação não encontrada");
    }

    return movimentacao;
  }

  async relatorioMovimentacoesPorPeriodo(
    data_inicio: string,
    data_fim: string,
    unidade_id?: number
  ) {
    if (!data_inicio || !data_fim) {
      throw new BadRequestException(
        "Parâmetros data_inicio e data_fim são obrigatórios"
      );
    }

    const whereClause: any = {
      data_movimentacao: {
        [Op.between]: [data_inicio, data_fim],
      },
    };

    if (unidade_id) {
      whereClause[Op.or] = [
        { unidade_origem_id: unidade_id },
        { unidade_destino_id: unidade_id },
      ];
    }

    const movimentacoes = await this.movimentacaoModel.findAll({
      where: whereClause,
      order: [["data_movimentacao", "DESC"]],
    });

    const resumo = {
      ENTRADA: { quantidade: 0, itens: 0 },
      SAIDA: { quantidade: 0, itens: 0 },
      TRANSFERENCIA: { quantidade: 0, itens: 0 },
      AJUSTE: { quantidade: 0, itens: 0 },
    };

    movimentacoes.forEach((mov) => {
      resumo[mov.tipo].quantidade += mov.quantidade;
      resumo[mov.tipo].itens += 1;
    });

    return {
      periodo: { data_inicio, data_fim },
      resumo,
      movimentacoes,
      total_movimentacoes: movimentacoes.length,
    };
  }

  async buscarUsuariosComMovimentacoes() {
    try {
      const [results]: any = await this.sequelize.query(`
        SELECT DISTINCT u.id, u.nome, u.email, u.cargo
        FROM usuarios u
        INNER JOIN movimentacoes m ON u.id = m.usuario_id
        ORDER BY u.nome ASC
      `);

      if (!results || results.length === 0) {
        const todosUsuarios = await this.usuarioModel.findAll({
          attributes: ["id", "nome", "email", "cargo"],
          order: [["nome", "ASC"]],
        });
        return todosUsuarios;
      }

      return results;
    } catch (error) {
      const todosUsuarios = await this.usuarioModel.findAll({
        attributes: ["id", "nome", "email", "cargo"],
        order: [["nome", "ASC"]],
      });
      return todosUsuarios;
    }
  }
}
