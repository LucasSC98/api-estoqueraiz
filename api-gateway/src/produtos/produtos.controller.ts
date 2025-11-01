import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  HttpException,
} from "@nestjs/common";
import { ProdutosService } from "./produtos.service";

@Controller()
export class ProdutosController {
  constructor(private readonly produtosService: ProdutosService) {}

  @Post("produtos")
  async criarProduto(
    @Body() body: any,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.produtosService.criarProduto(body, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao criar produto" },
        error.response?.status || 500
      );
    }
  }

  @Get("produtos")
  async listarProdutos(
    @Query() query: any,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.produtosService.listarProdutos(query, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao listar produtos" },
        error.response?.status || 500
      );
    }
  }

  @Get("produtos/:id")
  async buscarProdutoPorId(
    @Param("id") id: string,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.produtosService.buscarProdutoPorId(id, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao buscar produto" },
        error.response?.status || 500
      );
    }
  }

  @Put("produtos/:id")
  async atualizarProduto(
    @Param("id") id: string,
    @Body() body: any,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.produtosService.atualizarProduto(id, body, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao atualizar produto" },
        error.response?.status || 500
      );
    }
  }

  @Delete("produtos/:id")
  async deletarProduto(
    @Param("id") id: string,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.produtosService.deletarProduto(id, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao deletar produto" },
        error.response?.status || 500
      );
    }
  }

  @Put("produtos/:id/aprovar")
  async aprovarProduto(
    @Param("id") id: string,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.produtosService.aprovarProduto(id, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao aprovar produto" },
        error.response?.status || 500
      );
    }
  }

  @Post("categorias")
  async criarCategoria(
    @Body() body: any,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.produtosService.criarCategoria(body, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao criar categoria" },
        error.response?.status || 500
      );
    }
  }

  @Get("categorias")
  async listarCategorias(@Headers("authorization") auth: string) {
    try {
      return await this.produtosService.listarCategorias(auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao listar categorias" },
        error.response?.status || 500
      );
    }
  }

  @Get("categorias/:id")
  async buscarCategoriaPorId(
    @Param("id") id: string,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.produtosService.buscarCategoriaPorId(id, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao buscar categoria" },
        error.response?.status || 500
      );
    }
  }

  @Put("categorias/:id")
  async atualizarCategoria(
    @Param("id") id: string,
    @Body() body: any,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.produtosService.atualizarCategoria(id, body, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao atualizar categoria" },
        error.response?.status || 500
      );
    }
  }

  @Delete("categorias/:id")
  async deletarCategoria(
    @Param("id") id: string,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.produtosService.deletarCategoria(id, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao deletar categoria" },
        error.response?.status || 500
      );
    }
  }
}
