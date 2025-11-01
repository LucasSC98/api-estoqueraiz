import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';
import { Usuario } from './entities/usuario.entity';
import { Unidade } from './entities/unidade.entity';
import { JwtUtils } from './utils/jwt.utils';
import { EmailService } from './utils/email.service';
import { ValidacoesService } from './utils/validacoes.service';
import { AuthGuard } from './guards/auth.guard';

@Module({
  imports: [SequelizeModule.forFeature([Usuario, Unidade])],
  controllers: [UsuariosController],
  providers: [
    UsuariosService,
    JwtUtils,
    EmailService,
    ValidacoesService,
    AuthGuard,
  ],
  exports: [UsuariosService],
})
export class UsuariosModule {}
