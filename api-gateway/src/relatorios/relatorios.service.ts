import { Injectable } from "@nestjs/common";
import { HttpService } from "../shared/http.service";

@Injectable()
export class RelatoriosService {
  constructor(private httpService: HttpService) {}

  async gerarCurvaABC(query: any, auth: string) {
    const response = await this.httpService
      .getRelatoriosService()
      .get("/relatorios/curva-abc", {
        params: query,
        headers: { Authorization: auth },
      });
    return response.data;
  }

  async estatisticasGerais(query: any, auth: string) {
    const response = await this.httpService
      .getRelatoriosService()
      .get("/relatorios/estatisticas", {
        params: query,
        headers: { Authorization: auth },
      });
    return response.data;
  }
}
