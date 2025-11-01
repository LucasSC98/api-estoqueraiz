import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { Usuario } from './entities/usuario.entity';
import { Unidade } from './entities/unidade.entity';
import { JwtUtils } from './utils/jwt.utils';

@Module({
  imports: [SequelizeModule.forFeature([Usuario, Unidade])],
  controllers: [AuthController],
  providers: [AuthService, JwtUtils],
  exports: [AuthService, JwtUtils],
})
export class AuthModule {}
