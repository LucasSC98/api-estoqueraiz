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
import { UnidadesService } from './unidades.service';
import { CriarUnidadeDto } from './dto/criar-unidade.dto';
import { AtualizarUnidadeDto } from './dto/atualizar-unidade.dto';
import { AuthGuard } from './guards/auth.guard';

@Controller('unidades')
export class UnidadesController {
  constructor(private readonly unidadesService: UnidadesService) {}

  @Get()
  async buscarTodas() {
    const unidades = await this.unidadesService.buscarTodas();
    return {
      status: 'sucesso',
      data: unidades,
    };
  }

  @Get(':id')
  async buscarPorId(@Param('id', ParseIntPipe) id: number) {
    const unidade = await this.unidadesService.buscarPorId(id);
    return {
      status: 'sucesso',
      data: unidade,
    };
  }

  @Post()
  @UseGuards(AuthGuard)
  async criar(
    @Body() criarUnidadeDto: CriarUnidadeDto,
    @Request() req: any,
  ) {
    const unidade = await this.unidadesService.criar(
      criarUnidadeDto,
      req.usuario.id,
      req.usuario.cargo,
    );
    return {
      status: 'sucesso',
      message: 'Unidade criada com sucesso',
      data: unidade,
    };
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  async atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() atualizarUnidadeDto: AtualizarUnidadeDto,
    @Request() req: any,
  ) {
    const unidade = await this.unidadesService.atualizar(
      id,
      atualizarUnidadeDto,
      req.usuario.cargo,
    );
    return {
      status: 'sucesso',
      message: 'Unidade atualizada com sucesso',
      data: unidade,
    };
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deletar(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ) {
    const resultado = await this.unidadesService.deletar(
      id,
      req.usuario.cargo,
    );
    return {
      status: 'sucesso',
      ...resultado,
    };
  }
}
