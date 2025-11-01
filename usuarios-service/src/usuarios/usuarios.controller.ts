import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CriarUsuarioDto } from './dto/criar-usuario.dto';
import { AtualizarUsuarioDto } from './dto/atualizar-usuario.dto';
import { AprovarUsuarioDto } from './dto/aprovar-usuario.dto';
import { AlterarCargoDto } from './dto/alterar-cargo.dto';
import { AuthGuard } from './guards/auth.guard';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  @UseGuards(AuthGuard)
  async buscarTodos(@Req() req: any) {
    return this.usuariosService.buscarTodos();
  }

  @Get('pendentes')
  @UseGuards(AuthGuard)
  async buscarPendentes(@Req() req: any) {
    return this.usuariosService.buscarPendentes(req.usuario);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  async buscarPorId(@Param('id') id: string, @Req() req: any) {
    return this.usuariosService.buscarPorId(parseInt(id));
  }

  @Post()
  async criar(@Body() criarUsuarioDto: CriarUsuarioDto) {
    return this.usuariosService.criar(criarUsuarioDto);
  }

  @Put(':id')
  @UseGuards(AuthGuard)
  async atualizar(
    @Param('id') id: string,
    @Body() atualizarUsuarioDto: AtualizarUsuarioDto,
    @Req() req: any,
  ) {
    return this.usuariosService.atualizar(parseInt(id), atualizarUsuarioDto);
  }

  @Put(':id/aprovar')
  @UseGuards(AuthGuard)
  async aprovar(
    @Param('id') id: string,
    @Body() aprovarUsuarioDto: AprovarUsuarioDto,
    @Req() req: any,
  ) {
    return this.usuariosService.aprovar(parseInt(id), aprovarUsuarioDto, req.usuario);
  }

  @Put(':id/rejeitar')
  @UseGuards(AuthGuard)
  async rejeitar(@Param('id') id: string, @Req() req: any) {
    return this.usuariosService.rejeitar(parseInt(id), req.usuario);
  }

  @Put(':id/alterar-cargo')
  @UseGuards(AuthGuard)
  async alterarCargo(
    @Param('id') id: string,
    @Body() alterarCargoDto: AlterarCargoDto,
    @Req() req: any,
  ) {
    return this.usuariosService.alterarCargo(parseInt(id), alterarCargoDto, req.usuario);
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async deletar(@Param('id') id: string, @Req() req: any) {
    return this.usuariosService.deletar(parseInt(id));
  }
}
