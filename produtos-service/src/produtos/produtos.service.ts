import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  Inject,
} from "@nestjs/common";
import { InjectModel, InjectConnection } from "@nestjs/sequelize";
import { Sequelize, Op } from "sequelize";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";
import { Produto } from "./entities/produto.entity";
import { Categoria } from "../categorias/entities/categoria.entity";
import { CriarProdutoDto } from "./dto/criar-produto.dto";
import { AtualizarProdutoDto } from "./dto/atualizar-produto.dto";
import { AprovarProdutoDto } from "./dto/aprovar-produto.dto";
import { ValidacoesService } from "./utils/validacoes.service";

@Injectable()
export class ProdutosService {
  constructor(
    @InjectModel(Produto)
    private produtoModel: typeof Produto,
    @InjectModel(Categoria)
    private categoriaModel: typeof Categoria,
    private validacoesService: ValidacoesService,
    @InjectConnection()
    private sequelize: Sequelize,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  async buscarTodos(
    usuarioAuth: any,
    page: number = 1,
    limit: number = 15,
    filtroEstoque?: string
  ): Promise<any> {
    const cacheKey = `produtos:list:${page}:${limit}:${filtroEstoque || "all"}:${usuarioAuth.unidade_id || "gerente"}`;

    // Tentar buscar do cache
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      console.log(`✅ REDIS CACHE HIT: ${cacheKey}`);
      return cached;
    }

    console.log(`❌ REDIS CACHE MISS: ${cacheKey}`);

    const offset = (page - 1) * limit;

    const whereClause: any = { ativo: true };

    // Filtro por unidade
    if (usuarioAuth.cargo !== "gerente") {
      whereClause.unidade_id = usuarioAuth.unidade_id;
    }

    try {
      const queryOptions: any = {
        where: whereClause,
        offset,
        limit,
        include: [
          {
            model: Categoria,
            as: "categoria",
            attributes: ["id", "nome"],
          },
        ],
        order: [["id", "DESC"]],
      };

      // Aplicar filtro de estoque - Corrigido
      if (filtroEstoque === "baixo") {
        queryOptions.where = {
          ...queryOptions.where,
          [Op.and]: [
            this.sequelize.where(
              this.sequelize.col("quantidade_estoque"),
              Op.lte,
              this.sequelize.col("quantidade_minima")
            ),
          ],
        };
      } else if (filtroEstoque === "zerado") {
        queryOptions.where.quantidade_estoque = 0;
      }

      const { count, rows: produtos } =
        await this.produtoModel.findAndCountAll(queryOptions);

      const totalPages = Math.ceil(count / limit);

      const resultado = {
        produtos,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: count,
          itemsPerPage: limit,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      };

      // Salvar no cache (5 minutos = 300000ms)
      await this.cacheManager.set(cacheKey, resultado, 300000);
      console.log(`💾 REDIS CACHE SAVED: ${cacheKey}`);

      return resultado;
    } catch (error) {
      throw new BadRequestException(
        "Erro ao buscar produtos: " +
          (error instanceof Error ? error.message : String(error))
      );
    }
  }

  async buscarPorId(id: number, usuarioAuth: any): Promise<Produto> {
    const cacheKey = `produto:${id}`;

    // Tentar buscar do cache
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      console.log(`✅ REDIS CACHE HIT: ${cacheKey}`);
      return cached as Produto;
    }

    console.log(`❌ REDIS CACHE MISS: ${cacheKey}`);

    const produto = await this.produtoModel.findByPk(id, {
      include: [
        {
          model: Categoria,
          as: "categoria",
          attributes: ["id", "nome"],
        },
      ],
    });

    if (!produto) {
      throw new NotFoundException("Produto não encontrado");
    }

    // Validar acesso à unidade
    if (
      usuarioAuth.cargo !== "gerente" &&
      produto.unidade_id !== usuarioAuth.unidade_id
    ) {
      throw new ForbiddenException("Você não tem acesso a este produto");
    }

    // Salvar no cache
    await this.cacheManager.set(cacheKey, produto, 300000);
    console.log(`💾 REDIS CACHE SAVED: ${cacheKey}`);

    return produto;
  }

  async criar(
    criarProdutoDto: CriarProdutoDto,
    usuarioAuth: any
  ): Promise<Produto> {
    const transaction = await this.sequelize.transaction();

    try {
      // Validar unidade
      if (
        usuarioAuth.cargo !== "gerente" &&
        criarProdutoDto.unidade_id !== usuarioAuth.unidade_id
      ) {
        await transaction.rollback();
        throw new ForbiddenException(
          "Você só pode criar produtos para sua unidade"
        );
      }

      // Validar categoria existe
      const categoriaExists = await this.categoriaModel.findByPk(
        criarProdutoDto.categoria_id
      );
      if (!categoriaExists) {
        await transaction.rollback();
        throw new BadRequestException("Categoria não encontrada");
      }

      // Validar código de barras único
      if (criarProdutoDto.codigo_barras) {
        const codigoExists = await this.produtoModel.findOne({
          where: { codigo_barras: criarProdutoDto.codigo_barras },
        });
        if (codigoExists) {
          await transaction.rollback();
          throw new BadRequestException(
            "Código de barras já existe no sistema"
          );
        }
      }

      // Criar produto
      const novoProduto = await this.produtoModel.create(
        {
          ...criarProdutoDto,
          usuario_id: usuarioAuth.id,
          status_produto: "pendente",
          ativo: true,
        },
        { transaction }
      );

      await transaction.commit();
      return novoProduto;
    } catch (error) {
      await transaction.rollback();
      if (
        error instanceof BadRequestException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new BadRequestException(
        "Erro ao criar produto: " +
          (error instanceof Error ? error.message : String(error))
      );
    }
  }

  async buscarPendentes(usuarioAuth: any): Promise<Produto[]> {
    // Apenas financeiro e gerente
    if (usuarioAuth.cargo !== "financeiro" && usuarioAuth.cargo !== "gerente") {
      throw new ForbiddenException(
        "Apenas financeiro e gerente podem visualizar produtos pendentes"
      );
    }

    const whereClause: any = { status_produto: "pendente", ativo: true };

    // Se financeiro, apenas de sua unidade
    if (usuarioAuth.cargo === "financeiro") {
      whereClause.unidade_id = usuarioAuth.unidade_id;
    }

    try {
      return await this.produtoModel.findAll({
        where: whereClause,
        include: [{ model: Categoria, as: "categoria" }],
        order: [["criado_em", "ASC"]],
      });
    } catch (error) {
      throw new BadRequestException("Erro ao buscar produtos pendentes");
    }
  }

  async aprovar(
    id: number,
    aprovarProdutoDto: AprovarProdutoDto,
    usuarioAuth: any
  ): Promise<Produto> {
    const transaction = await this.sequelize.transaction();

    try {
      // Apenas financeiro e gerente
      if (
        usuarioAuth.cargo !== "financeiro" &&
        usuarioAuth.cargo !== "gerente"
      ) {
        await transaction.rollback();
        throw new ForbiddenException(
          "Apenas financeiro e gerente podem aprovar produtos"
        );
      }

      const produto = await this.produtoModel.findByPk(id, { transaction });

      if (!produto) {
        await transaction.rollback();
        throw new NotFoundException("Produto não encontrado");
      }

      if (produto.status_produto !== "pendente") {
        await transaction.rollback();
        throw new BadRequestException(
          "Apenas produtos pendentes podem ser aprovados"
        );
      }

      // Se financeiro, validar unidade
      if (
        usuarioAuth.cargo === "financeiro" &&
        produto.unidade_id !== usuarioAuth.unidade_id
      ) {
        await transaction.rollback();
        throw new ForbiddenException(
          "Você só pode aprovar produtos de sua unidade"
        );
      }

      await produto.update(
        {
          preco_custo: aprovarProdutoDto.preco_custo,
          preco_venda: aprovarProdutoDto.preco_venda,
          status_produto: "aprovado",
        },
        { transaction }
      );

      await transaction.commit();
      return produto;
    } catch (error) {
      await transaction.rollback();
      if (
        error instanceof BadRequestException ||
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException(
        "Erro ao aprovar produto: " +
          (error instanceof Error ? error.message : String(error))
      );
    }
  }

  async atualizar(
    id: number,
    atualizarProdutoDto: AtualizarProdutoDto,
    usuarioAuth: any
  ): Promise<Produto> {
    const transaction = await this.sequelize.transaction();

    try {
      const produto = await this.produtoModel.findByPk(id, { transaction });

      if (!produto) {
        await transaction.rollback();
        throw new NotFoundException("Produto não encontrado");
      }

      // Validar acesso à unidade
      if (
        usuarioAuth.cargo !== "gerente" &&
        produto.unidade_id !== usuarioAuth.unidade_id
      ) {
        await transaction.rollback();
        throw new ForbiddenException("Você não tem acesso a este produto");
      }

      // Se mudar código de barras, validar se é único
      if (
        atualizarProdutoDto.codigo_barras &&
        atualizarProdutoDto.codigo_barras !== produto.codigo_barras
      ) {
        const codigoExists = await this.produtoModel.findOne({
          where: { codigo_barras: atualizarProdutoDto.codigo_barras },
        });
        if (codigoExists) {
          await transaction.rollback();
          throw new BadRequestException("Código de barras já existe");
        }
      }

      await produto.update(atualizarProdutoDto, { transaction });
      await transaction.commit();
      await this.cacheManager.del(`produto:${id}`);

      return produto;
    } catch (error) {
      await transaction.rollback();
      if (
        error instanceof BadRequestException ||
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException(
        "Erro ao atualizar produto: " +
          (error instanceof Error ? error.message : String(error))
      );
    }
  }

  async deletar(id: number, usuarioAuth: any): Promise<{ message: string }> {
    const transaction = await this.sequelize.transaction();

    try {
      const produto = await this.produtoModel.findByPk(id, { transaction });

      if (!produto) {
        await transaction.rollback();
        throw new NotFoundException("Produto não encontrado");
      }

      // Validar acesso à unidade
      if (
        usuarioAuth.cargo !== "gerente" &&
        produto.unidade_id !== usuarioAuth.unidade_id
      ) {
        await transaction.rollback();
        throw new ForbiddenException("Você não tem acesso a este produto");
      }

      // Soft delete
      await produto.update({ ativo: false }, { transaction });
      await transaction.commit();

      // Invalidar cache do produto específico
      await this.cacheManager.del(`produto:${id}`);
      console.log(`🗑️ REDIS CACHE INVALIDADO: produto:${id}`);

      return { message: "Produto deletado com sucesso" };
    } catch (error) {
      await transaction.rollback();
      if (
        error instanceof BadRequestException ||
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException(
        "Erro ao deletar produto: " +
          (error instanceof Error ? error.message : String(error))
      );
    }
  }

  async buscarPorCategoria(
    categoriaId: number,
    usuarioAuth: any,
    page: number = 1,
    limit: number = 15
  ): Promise<any> {
    const offset = (page - 1) * limit;

    const whereClause: any = {
      categoria_id: categoriaId,
      ativo: true,
    };

    if (usuarioAuth.cargo !== "gerente") {
      whereClause.unidade_id = usuarioAuth.unidade_id;
    }

    try {
      const { count, rows: produtos } = await this.produtoModel.findAndCountAll(
        {
          where: whereClause,
          offset,
          limit,
          include: [{ model: Categoria, as: "categoria" }],
          order: [["nome", "ASC"]],
        }
      );

      const totalPages = Math.ceil(count / limit);

      return {
        produtos,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: count,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      throw new BadRequestException("Erro ao buscar produtos por categoria");
    }
  }

  async buscarPorUnidade(
    unidadeId: number,
    usuarioAuth: any,
    page: number = 1,
    limit: number = 15
  ): Promise<any> {
    // Validar acesso
    if (
      usuarioAuth.cargo !== "gerente" &&
      unidadeId !== usuarioAuth.unidade_id
    ) {
      throw new ForbiddenException("Você não tem acesso a esta unidade");
    }

    const offset = (page - 1) * limit;

    try {
      const { count, rows: produtos } = await this.produtoModel.findAndCountAll(
        {
          where: {
            unidade_id: unidadeId,
            ativo: true,
          },
          offset,
          limit,
          include: [{ model: Categoria, as: "categoria" }],
          order: [["nome", "ASC"]],
        }
      );

      const totalPages = Math.ceil(count / limit);

      return {
        produtos,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: count,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      throw new BadRequestException("Erro ao buscar produtos por unidade");
    }
  }

  async buscarEstoqueBaixo(usuarioAuth: any): Promise<Produto[]> {
    try {
      const whereClause: any = { ativo: true };

      if (usuarioAuth.cargo !== "gerente") {
        whereClause.unidade_id = usuarioAuth.unidade_id;
      }

      // Usar Op corretamente
      return await this.produtoModel.findAll({
        where: {
          ...whereClause,
          [Op.and]: [
            this.sequelize.where(
              this.sequelize.col("quantidade_estoque"),
              Op.lte,
              this.sequelize.col("quantidade_minima")
            ),
          ],
        },
        include: [
          {
            model: Categoria,
            as: "categoria",
            attributes: ["id", "nome"],
          },
        ],
        order: [["quantidade_estoque", "ASC"]],
      });
    } catch (error) {
      throw new BadRequestException(
        "Erro ao buscar produtos com estoque baixo: " +
          (error instanceof Error ? error.message : String(error))
      );
    }
  }
}
