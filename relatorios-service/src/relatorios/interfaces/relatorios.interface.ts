export interface ProdutoCurvaABC {
  produto_id: number;
  nome: string;
  categoria: string;
  unidade: string;
  quantidade_vendida: number;
  valor_total: number;
  percentual_participacao: number;
  percentual_acumulado: number;
  classificacao: "A" | "B" | "C";
}

export interface ResumoCurvaABC {
  classe: "A" | "B" | "C";
  quantidade_produtos: number;
  valor_total: number;
  percentual_valor: number;
  percentual_produtos: number;
}

export interface CurvaABCResponse {
  message: string;
  produtos: ProdutoCurvaABC[];
  resumo: ResumoCurvaABC[];
  estatisticas: {
    total_produtos: number;
    valor_total_geral: number;
    periodo: { data_inicio?: string; data_fim?: string };
    unidade_id?: number | string;
  };
}

export interface EstatisticasResponse {
  estatisticas_gerais: {
    total_movimentacoes: number;
    total_saidas: number;
    total_entradas: number;
  };
  movimentacoes_por_mes: any[];
}
