import { Controller, Get, Query, Headers, HttpException } from "@nestjs/common";
import { RelatoriosService } from "./relatorios.service";

@Controller("relatorios")
export class RelatoriosController {
  constructor(private readonly relatoriosService: RelatoriosService) {}

  @Get("curva-abc")
  async gerarCurvaABC(
    @Query() query: any,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.relatoriosService.gerarCurvaABC(query, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao gerar Curva ABC" },
        error.response?.status || 500
      );
    }
  }

  @Get("estatisticas")
  async estatisticasGerais(
    @Query() query: any,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.relatoriosService.estatisticasGerais(query, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao buscar estatísticas" },
        error.response?.status || 500
      );
    }
  }
}
