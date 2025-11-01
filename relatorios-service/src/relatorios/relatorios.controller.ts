import { Controller, Get, Query, UseGuards, Req } from "@nestjs/common";
import { RelatoriosService } from "./relatorios.service";
import { AuthGuard } from "./guards/auth.guard";
import {
  CurvaABCResponse,
  EstatisticasResponse,
} from "./interfaces/relatorios.interface";

@Controller("relatorios")
@UseGuards(AuthGuard)
export class RelatoriosController {
  constructor(private readonly relatoriosService: RelatoriosService) {}

  @Get("curva-abc")
  async gerarCurvaABC(
    @Query("data_inicio") data_inicio: string,
    @Query("data_fim") data_fim: string,
    @Query("unidade_id") unidade_id: number,
    @Req() req: any
  ): Promise<CurvaABCResponse> {
    const usuario = req.usuario;
    const unidadePermitida =
      usuario.cargo === "gerente" ? null : usuario.unidade_id;

    return await this.relatoriosService.gerarCurvaABC(
      data_inicio,
      data_fim,
      unidade_id,
      unidadePermitida
    );
  }

  @Get("estatisticas")
  async estatisticasGerais(
    @Query("unidade_id") unidade_id: number,
    @Req() req: any
  ): Promise<EstatisticasResponse> {
    const usuario = req.usuario;
    const unidadePermitida =
      usuario.cargo === "gerente" ? null : usuario.unidade_id;

    return await this.relatoriosService.estatisticasGerais(
      unidade_id,
      unidadePermitida
    );
  }
}
