import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ProdutosService } from './produtos.service';
import { CriarProdutoDto } from './dto/criar-produto.dto';
import { AtualizarProdutoDto } from './dto/atualizar-produto.dto';
import { AprovarProdutoDto } from './dto/aprovar-produto.dto';
import { AuthGuard } from './guards/auth.guard';

@Controller('produtos')
export class ProdutosController {
  constructor(private readonly produtosService: ProdutosService) {}

  @Get()
  @UseGuards(AuthGuard)
  async buscarTodos(
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Query('filtro_estoque') filtroEstoque?: string,
    @Request() req?: any,
  ) {
    const resultado = await this.produtosService.buscarTodos(
      req.usuario,
      page || 1,
      limit || 15,
      filtroEstoque,
    );
    return {
      status: 'sucesso',
      ...resultado,
    };
  }

  @Get('pendentes')
  @UseGuards(AuthGuard)
  async buscarPendentes(@Request() req: any) {
    const produtos = await this.produtosService.buscarPendentes(req.usuario);
    return {
      status: 'sucesso',
      data: produtos,
    };
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async buscarPorId(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ) {
    const produto = await this.produtosService.buscarPorId(id, req.usuario);
    return {
      status: 'sucesso',
      data: produto,
    };
  }

  @Get('categoria/:categoria_id')
  @UseGuards(AuthGuard)
  async buscarPorCategoria(
    @Param('categoria_id', ParseIntPipe) categoriaId: number,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Request() req?: any,
  ) {
    const resultado = await this.produtosService.buscarPorCategoria(
      categoriaId,
      req.usuario,
      page || 1,
      limit || 15,
    );
    return {
      status: 'sucesso',
      ...resultado,
    };
  }

  @Get('unidade/:unidade_id')
  @UseGuards(AuthGuard)
  async buscarPorUnidade(
    @Param('unidade_id', ParseIntPipe) unidadeId: number,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
    @Request() req?: any,
  ) {
    const resultado = await this.produtosService.buscarPorUnidade(
      unidadeId,
      req.usuario,
      page || 1,
      limit || 15,
    );
    return {
      status: 'sucesso',
      ...resultado,
    };
  }

  @Get('estoque/baixo')
  @UseGuards(AuthGuard)
  async buscarEstoqueBaixo(@Request() req: any) {
    const produtos = await this.produtosService.buscarEstoqueBaixo(req.usuario);
    return {
      status: 'sucesso',
      data: produtos,
    };
  }

  @Post()
  @UseGuards(AuthGuard)
  async criar(
    @Body() criarProdutoDto: CriarProdutoDto,
    @Request() req: any,
  ) {
    const produto = await this.produtosService.criar(criarProdutoDto, req.usuario);
    return {
      status: 'sucesso',
      message: 'Produto criado com sucesso (aguardando aprovação)',
      data: produto,
    };
  }

  @Patch(':id/aprovar')
  @UseGuards(AuthGuard)
  async aprovar(
    @Param('id', ParseIntPipe) id: number,
    @Body() aprovarProdutoDto: AprovarProdutoDto,
    @Request() req: any,
  ) {
    const produto = await this.produtosService.aprovar(id, aprovarProdutoDto, req.usuario);
    return {
      status: 'sucesso',
      message: 'Produto aprovado com sucesso',
      data: produto,
    };
  }

  @Patch(':id')
  @UseGuards(AuthGuard)
  async atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() atualizarProdutoDto: AtualizarProdutoDto,
    @Request() req: any,
  ) {
    const produto = await this.produtosService.atualizar(id, atualizarProdutoDto, req.usuario);
    return {
      status: 'sucesso',
      message: 'Produto atualizado com sucesso',
      data: produto,
    };
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deletar(
    @Param('id', ParseIntPipe) id: number,
    @Request() req: any,
  ) {
    const resultado = await this.produtosService.deletar(id, req.usuario);
    return {
      status: 'sucesso',
      ...resultado,
    };
  }
}
