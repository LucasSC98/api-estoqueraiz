import { Injectable } from "@nestjs/common";
import { HttpService } from "../shared/http.service";

@Injectable()
export class ProdutosService {
  constructor(private httpService: HttpService) {}

  async criarProduto(body: any, auth: string) {
    const response = await this.httpService
      .getProdutosService()
      .post("/produtos", body, { headers: { Authorization: auth } });
    return response.data;
  }

  async listarProdutos(query: any, auth: string) {
    const params = {
      page: query.page || 1,
      limit: query.limit || 15,
      filtro_estoque: query.filtro_estoque || "todos",
    };

    const response = await this.httpService
      .getProdutosService()
      .get("/produtos", { params, headers: { Authorization: auth } });
    return response.data;
  }

  async buscarProdutoPorId(id: string, auth: string) {
    const response = await this.httpService
      .getProdutosService()
      .get(`/produtos/${id}`, { headers: { Authorization: auth } });
    return response.data;
  }

  async atualizarProduto(id: string, body: any, auth: string) {
    const response = await this.httpService
      .getProdutosService()
      .put(`/produtos/${id}`, body, { headers: { Authorization: auth } });
    return response.data;
  }

  async deletarProduto(id: string, auth: string) {
    const response = await this.httpService
      .getProdutosService()
      .delete(`/produtos/${id}`, { headers: { Authorization: auth } });
    return response.data;
  }

  async aprovarProduto(id: string, auth: string) {
    const response = await this.httpService
      .getProdutosService()
      .put(`/produtos/${id}/aprovar`, {}, { headers: { Authorization: auth } });
    return response.data;
  }

  async criarCategoria(body: any, auth: string) {
    const response = await this.httpService
      .getProdutosService()
      .post("/categorias", body, { headers: { Authorization: auth } });
    return response.data;
  }

  async listarCategorias(auth: string) {
    const response = await this.httpService
      .getProdutosService()
      .get("/categorias", { headers: { Authorization: auth } });
    return response.data;
  }

  async buscarCategoriaPorId(id: string, auth: string) {
    const response = await this.httpService
      .getProdutosService()
      .get(`/categorias/${id}`, { headers: { Authorization: auth } });
    return response.data;
  }

  async atualizarCategoria(id: string, body: any, auth: string) {
    const response = await this.httpService
      .getProdutosService()
      .put(`/categorias/${id}`, body, { headers: { Authorization: auth } });
    return response.data;
  }

  async deletarCategoria(id: string, auth: string) {
    const response = await this.httpService
      .getProdutosService()
      .delete(`/categorias/${id}`, { headers: { Authorization: auth } });
    return response.data;
  }
}
