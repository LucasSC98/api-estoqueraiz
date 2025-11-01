import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from "@nestjs/common";
import { MovimentacoesService } from "./movimentacoes.service";
import { CriarMovimentacaoDto } from "./dto/criar-movimentacao.dto";
import { AuthGuard } from "./guards/auth.guard";

@Controller("movimentacoes")
@UseGuards(AuthGuard)
export class MovimentacoesController {
  constructor(private readonly movimentacoesService: MovimentacoesService) {}

  @Post()
  async criarMovimentacao(
    @Body() dto: CriarMovimentacaoDto,
    @Request() req: any
  ) {
    const usuarioId = req.user.id;
    const usuarioCargo = req.user.cargo;
    const unidadePermitida = req.user.unidade_id;

    return await this.movimentacoesService.criarMovimentacao(
      dto,
      usuarioId,
      usuarioCargo,
      unidadePermitida
    );
  }

  @Get()
  async buscarMovimentacoes(@Query() query: any, @Request() req: any) {
    const {
      produto_id,
      tipo,
      unidade_id,
      data_inicio,
      data_fim,
      search,
      page = 1,
      limit = 10,
    } = query;

    const unidadePermitida =
      req.user.cargo === "gerente" ? null : req.user.unidade_id;

    return await this.movimentacoesService.buscarMovimentacoes(
      produto_id ? parseInt(produto_id) : undefined,
      tipo,
      unidade_id ? parseInt(unidade_id) : undefined,
      data_inicio,
      data_fim,
      search,
      parseInt(page),
      parseInt(limit),
      unidadePermitida
    );
  }

  @Get("relatorio")
  async relatorioMovimentacoes(@Query() query: any) {
    const { data_inicio, data_fim, unidade_id } = query;

    return await this.movimentacoesService.relatorioMovimentacoesPorPeriodo(
      data_inicio,
      data_fim,
      unidade_id ? parseInt(unidade_id) : undefined
    );
  }

  @Get("usuarios-com-movimentacoes")
  async buscarUsuariosComMovimentacoes() {
    return await this.movimentacoesService.buscarUsuariosComMovimentacoes();
  }

  @Get(":id")
  async buscarMovimentacaoPorId(@Param("id") id: string) {
    return await this.movimentacoesService.buscarMovimentacaoPorId(
      parseInt(id)
    );
  }
}
