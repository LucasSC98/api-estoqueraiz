import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { CategoriasService } from './categorias.service';
import { CriarCategoriaDto } from './dto/criar-categoria.dto';
import { AtualizarCategoriaDto } from './dto/atualizar-categoria.dto';
import { AuthGuard } from '../produtos/guards/auth.guard';

@Controller('categorias')
export class CategoriasController {
  constructor(private readonly categoriasService: CategoriasService) {}

  @Get()
  async buscarTodas() {
    const categorias = await this.categoriasService.buscarTodas();
    return {
      status: 'sucesso',
      data: categorias,
    };
  }

  @Get(':id')
  async buscarPorId(@Param('id', ParseIntPipe) id: number) {
    const categoria = await this.categoriasService.buscarPorId(id);
    return {
      status: 'sucesso',
      data: categoria,
    };
  }

  @Post()
  @UseGuards(AuthGuard)
  async criar(
    @Body() criarCategoriaDto: CriarCategoriaDto,
    @Request() req: any,
  ) {
    const categoria = await this.categoriasService.criar(criarCategoriaDto, req.usuario);
    return {
      status: 'sucesso',
      message: 'Categoria criada com sucesso',
      data: categoria,
    };
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  async atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() atualizarCategoriaDto: AtualizarCategoriaDto,
    @Request() req: any,
  ) {
    const categoria = await this.categoriasService.atualizar(
      id,
      atualizarCategoriaDto,
      req.usuario,
    );
    return {
      status: 'sucesso',
      message: 'Categoria atualizada com sucesso',
      data: categoria,
    };
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deletar(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ) {
    const resultado = await this.categoriasService.deletar(id, req.usuario);
    return {
      status: 'sucesso',
      ...resultado,
    };
  }
}
