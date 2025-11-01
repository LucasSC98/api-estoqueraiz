import { Injectable, Inject } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";
import { Movimentacao } from "./entities/movimentacao.entity";
import { Produto } from "./entities/produto.entity";
import { Categoria } from "./entities/categoria.entity";
import { Unidade } from "./entities/unidade.entity";
import { Op } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import {
  ProdutoCurvaABC,
  ResumoCurvaABC,
  CurvaABCResponse,
  EstatisticasResponse,
} from "./interfaces/relatorios.interface";

@Injectable()
export class RelatoriosService {
  constructor(
    @InjectModel(Movimentacao)
    private movimentacaoModel: typeof Movimentacao,
    @InjectModel(Produto)
    private produtoModel: typeof Produto,
    private sequelize: Sequelize,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  async gerarCurvaABC(
    data_inicio?: string,
    data_fim?: string,
    unidade_id?: number,
    unidadePermitida?: number
  ): Promise<CurvaABCResponse> {
    const cacheKey = `curva-abc:${data_inicio || "all"}:${data_fim || "all"}:${
      unidade_id || unidadePermitida || "all"
    }`;

    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      console.log(`REDIS CACHE HIT: ${cacheKey}`);
      return cached as CurvaABCResponse;
    }

    console.log(`REDIS CACHE MISS: ${cacheKey}`);

    const whereClause: any = {
      tipo: "SAIDA",
    };

    if (data_inicio && data_fim) {
      whereClause.data_movimentacao = {
        [Op.between]: [data_inicio, data_fim],
      };
    }

    if (unidadePermitida !== null && unidadePermitida !== undefined) {
      whereClause.unidade_origem_id = unidadePermitida;
    } else if (unidade_id) {
      whereClause.unidade_origem_id = unidade_id;
    }

    const movimentacoes = await this.movimentacaoModel.findAll({
      where: whereClause,
      include: [
        {
          model: Produto,
          as: "produto",
          attributes: ["id", "nome", "preco_venda"],
          include: [
            { model: Categoria, as: "categoria", attributes: ["nome"] },
            { model: Unidade, as: "unidade", attributes: ["nome"] },
          ],
        },
      ],
      attributes: ["produto_id", "quantidade"],
    });

    if (movimentacoes.length === 0) {
      return {
        message: "Nenhuma movimentação de saída encontrada para o período",
        produtos: [],
        resumo: [],
        estatisticas: {
          total_produtos: 0,
          valor_total_geral: 0,
          periodo: { data_inicio, data_fim },
        },
      };
    }

    const produtosAgrupados = new Map<
      number,
      {
        produto_id: number;
        nome: string;
        categoria: string;
        unidade: string;
        quantidade_vendida: number;
        preco_venda: number;
      }
    >();

    movimentacoes.forEach((movimentacao: any) => {
      const produto = movimentacao.produto;
      if (!produto || !produto.preco_venda) return;

      const produtoId = produto.id;
      const quantidade = movimentacao.quantidade;
      const precoVenda = parseFloat(produto.preco_venda);

      if (produtosAgrupados.has(produtoId)) {
        const produtoExistente = produtosAgrupados.get(produtoId)!;
        produtoExistente.quantidade_vendida += quantidade;
      } else {
        produtosAgrupados.set(produtoId, {
          produto_id: produtoId,
          nome: produto.nome,
          categoria: produto.categoria?.nome || "Sem categoria",
          unidade: produto.unidade?.nome || "Sem unidade",
          quantidade_vendida: quantidade,
          preco_venda: precoVenda,
        });
      }
    });

    const produtosComValor = Array.from(produtosAgrupados.values()).map(
      (produto) => ({
        ...produto,
        valor_total: produto.quantidade_vendida * produto.preco_venda,
      })
    );

    produtosComValor.sort((a, b) => b.valor_total - a.valor_total);

    const valorTotalGeral = produtosComValor.reduce(
      (total, produto) => total + produto.valor_total,
      0
    );

    let percentualAcumulado = 0;
    const produtosCurvaABC: ProdutoCurvaABC[] = produtosComValor.map(
      (produto) => {
        const percentualParticipacao =
          (produto.valor_total / valorTotalGeral) * 100;
        percentualAcumulado += percentualParticipacao;

        let classificacao: "A" | "B" | "C";
        if (percentualAcumulado <= 80) {
          classificacao = "A";
        } else if (percentualAcumulado <= 95) {
          classificacao = "B";
        } else {
          classificacao = "C";
        }

        return {
          produto_id: produto.produto_id,
          nome: produto.nome,
          categoria: produto.categoria,
          unidade: produto.unidade,
          quantidade_vendida: produto.quantidade_vendida,
          valor_total: produto.valor_total,
          percentual_participacao:
            Math.round(percentualParticipacao * 100) / 100,
          percentual_acumulado: Math.round(percentualAcumulado * 100) / 100,
          classificacao,
        };
      }
    );

    const resumo: ResumoCurvaABC[] = ["A", "B", "C"].map((classe) => {
      const produtosDaClasse = produtosCurvaABC.filter(
        (p) => p.classificacao === classe
      );
      const valorTotalClasse = produtosDaClasse.reduce(
        (total, p) => total + p.valor_total,
        0
      );

      return {
        classe: classe as "A" | "B" | "C",
        quantidade_produtos: produtosDaClasse.length,
        valor_total: valorTotalClasse,
        percentual_valor:
          Math.round((valorTotalClasse / valorTotalGeral) * 10000) / 100,
        percentual_produtos:
          Math.round(
            (produtosDaClasse.length / produtosCurvaABC.length) * 10000
          ) / 100,
      };
    });

    const resultado = {
      message: "Curva ABC gerada com sucesso",
      produtos: produtosCurvaABC,
      resumo,
      estatisticas: {
        total_produtos: produtosCurvaABC.length,
        valor_total_geral: valorTotalGeral,
        periodo: { data_inicio, data_fim },
        unidade_id: unidade_id || "todas",
      },
    };

    // Salvar no cache
    await this.cacheManager.set(cacheKey, resultado, 300000);
    console.log(`💾 REDIS CACHE SAVED: ${cacheKey}`);

    return resultado;
  }

  async estatisticasGerais(
    unidade_id?: number,
    unidadePermitida?: number
  ): Promise<EstatisticasResponse> {
    const cacheKey = `estatisticas:${unidade_id || unidadePermitida || "all"}`;

    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      console.log(`REDIS CACHE HIT: ${cacheKey}`);
      return cached as EstatisticasResponse;
    }

    console.log(`REDIS CACHE MISS: ${cacheKey}`);

    const whereClause: any = {};

    if (unidadePermitida !== null && unidadePermitida !== undefined) {
      whereClause.unidade_origem_id = unidadePermitida;
    } else if (unidade_id) {
      whereClause.unidade_origem_id = unidade_id;
    }

    const [totalMovimentacoes, totalSaidas, totalEntradas] = await Promise.all([
      this.movimentacaoModel.count({ where: whereClause }),
      this.movimentacaoModel.count({
        where: { ...whereClause, tipo: "SAIDA" },
      }),
      this.movimentacaoModel.count({
        where: { ...whereClause, tipo: "ENTRADA" },
      }),
    ]);

    const seiseMesesAtras = new Date();
    seiseMesesAtras.setMonth(seiseMesesAtras.getMonth() - 6);

    const movimentacoesPorMes = await this.movimentacaoModel.findAll({
      where: {
        ...whereClause,
        data_movimentacao: {
          [Op.gte]: seiseMesesAtras,
        },
      },
      attributes: [
        [
          this.sequelize.fn(
            "DATE_TRUNC",
            "month",
            this.sequelize.col("data_movimentacao")
          ),
          "mes",
        ],
        [this.sequelize.fn("COUNT", this.sequelize.col("id")), "total"],
        "tipo",
      ],
      group: ["mes", "tipo"],
      order: [["mes", "ASC"]],
      raw: true,
    });

    const resultado = {
      estatisticas_gerais: {
        total_movimentacoes: totalMovimentacoes,
        total_saidas: totalSaidas,
        total_entradas: totalEntradas,
      },
      movimentacoes_por_mes: movimentacoesPorMes,
    };

    await this.cacheManager.set(cacheKey, resultado, 300000);
    console.log(`REDIS CACHE SAVED: ${cacheKey}`);

    return resultado;
  }
}
