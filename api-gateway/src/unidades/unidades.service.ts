import { Injectable } from "@nestjs/common";
import { HttpService } from "../shared/http.service";

@Injectable()
export class UnidadesService {
  constructor(private httpService: HttpService) {}

  async criar(body: any, auth: string) {
    const response = await this.httpService
      .getUnidadesService()
      .post("/unidades", body, { headers: { Authorization: auth } });
    return response.data;
  }

  async listar(auth: string) {
    const response = await this.httpService
      .getUnidadesService()
      .get("/unidades", { headers: { Authorization: auth } });
    return response.data;
  }

  async buscarPorId(id: string, auth: string) {
    const response = await this.httpService
      .getUnidadesService()
      .get(`/unidades/${id}`, { headers: { Authorization: auth } });
    return response.data;
  }

  async atualizar(id: string, body: any, auth: string) {
    const response = await this.httpService
      .getUnidadesService()
      .put(`/unidades/${id}`, body, { headers: { Authorization: auth } });
    return response.data;
  }

  async deletar(id: string, auth: string) {
    const response = await this.httpService
      .getUnidadesService()
      .delete(`/unidades/${id}`, { headers: { Authorization: auth } });
    return response.data;
  }
}
