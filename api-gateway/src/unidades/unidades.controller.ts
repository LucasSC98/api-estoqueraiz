import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Headers,
  HttpException,
} from "@nestjs/common";
import { UnidadesService } from "./unidades.service";

@Controller("unidades")
export class UnidadesController {
  constructor(private readonly unidadesService: UnidadesService) {}

  @Post()
  async criar(@Body() body: any, @Headers("authorization") auth: string) {
    try {
      return await this.unidadesService.criar(body, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao criar unidade" },
        error.response?.status || 500
      );
    }
  }

  @Get()
  async listar(@Headers("authorization") auth: string) {
    try {
      return await this.unidadesService.listar(auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao listar unidades" },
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
      return await this.unidadesService.buscarPorId(id, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao buscar unidade" },
        error.response?.status || 500
      );
    }
  }

  @Put(":id")
  async atualizar(
    @Param("id") id: string,
    @Body() body: any,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.unidadesService.atualizar(id, body, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao atualizar unidade" },
        error.response?.status || 500
      );
    }
  }

  @Delete(":id")
  async deletar(
    @Param("id") id: string,
    @Headers("authorization") auth: string
  ) {
    try {
      return await this.unidadesService.deletar(id, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao deletar unidade" },
        error.response?.status || 500
      );
    }
  }
}
