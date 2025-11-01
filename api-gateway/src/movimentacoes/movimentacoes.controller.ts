import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Headers,
  HttpException,
} from "@nestjs/common";
import { MovimentacoesService } from "./movimentacoes.service";

@Controller("movimentacoes")
export class MovimentacoesController {
  constructor(private readonly movimentacoesService: MovimentacoesService) {}

  @Post()
  async criar(@Body() body: any, @Headers("authorization") auth: string) {
    try {
      return await this.movimentacoesService.criar(body, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao criar movimentação" },
        error.response?.status || 500
      );
    }
  }

  @Get()
  async listar(@Query() query: any, @Headers("authorization") auth: string) {
    try {
      return await this.movimentacoesService.listar(query, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao listar movimentações" },
        error.response?.status || 500
      );
    }
  }

  @Get(":id")
  async buscarPorId(
    @Param("id") id: string,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.movimentacoesService.buscarPorId(id, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao buscar movimentação" },
        error.response?.status || 500
      );
    }
  }
}
