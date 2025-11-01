import { Injectable } from "@nestjs/common";
import { HttpService } from "../shared/http.service";

@Injectable()
export class UsuariosService {
  constructor(private httpService: HttpService) {}

  async criar(body: any, auth: string) {
    const response = await this.httpService
      .getUsuariosService()
      .post("/usuarios", body, { headers: { Authorization: auth } });
    return response.data;
  }

  async listar(auth: string) {
    const response = await this.httpService
      .getUsuariosService()
      .get("/usuarios", { headers: { Authorization: auth } });
    return response.data;
  }

  async buscarPorId(id: string, auth: string) {
    const response = await this.httpService
      .getUsuariosService()
      .get(`/usuarios/${id}`, { headers: { Authorization: auth } });
    return response.data;
  }

  async atualizar(id: string, body: any, auth: string) {
    const response = await this.httpService
      .getUsuariosService()
      .put(`/usuarios/${id}`, body, { headers: { Authorization: auth } });
    return response.data;
  }

  async deletar(id: string, auth: string) {
    const response = await this.httpService
      .getUsuariosService()
      .delete(`/usuarios/${id}`, { headers: { Authorization: auth } });
    return response.data;
  }
}
