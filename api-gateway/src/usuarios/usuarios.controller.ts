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
import { UsuariosService } from "./usuarios.service";

@Controller("usuarios")
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Post()
  async criar(@Body() body: any, @Headers("authorization") auth: string) {
    try {
      return await this.usuariosService.criar(body, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao criar usuário" },
        error.response?.status || 500
      );
    }
  }

  @Get()
  async listar(@Headers("authorization") auth: string) {
    try {
      return await this.usuariosService.listar(auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao listar usuários" },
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
      return await this.usuariosService.buscarPorId(id, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao buscar usuário" },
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
      return await this.usuariosService.atualizar(id, body, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao atualizar usuário" },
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
      return await this.usuariosService.deletar(id, auth);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao deletar usuário" },
        error.response?.status || 500
      );
    }
  }
}
