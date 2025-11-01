import { Injectable } from "@nestjs/common";
import { HttpService } from "../shared/http.service";

@Injectable()
export class MovimentacoesService {
  constructor(private httpService: HttpService) {}

  async criar(body: any, auth: string) {
    const response = await this.httpService
      .getMovimentacoesService()
      .post("/movimentacoes", body, { headers: { Authorization: auth } });
    return response.data;
  }

  async listar(query: any, auth: string) {
    const response = await this.httpService
      .getMovimentacoesService()
      .get("/movimentacoes", {
        params: query,
        headers: { Authorization: auth },
      });
    return response.data;
  }

  async buscarPorId(id: string, auth: string) {
    const response = await this.httpService
      .getMovimentacoesService()
      .get(`/movimentacoes/${id}`, { headers: { Authorization: auth } });
    return response.data;
  }
}
