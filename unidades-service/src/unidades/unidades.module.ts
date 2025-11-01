import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UnidadesController } from './unidades.controller';
import { UnidadesService } from './unidades.service';
import { Unidade } from './entities/unidade.entity';
import { JwtUtils } from './utils/jwt.utils';
import { ValidacoesService } from './utils/validacoes.service';
import { AuthGuard } from './guards/auth.guard';

@Module({
  imports: [SequelizeModule.forFeature([Unidade])],
  controllers: [UnidadesController],
  providers: [UnidadesService, JwtUtils, ValidacoesService, AuthGuard],
  exports: [UnidadesService, JwtUtils],
})
export class UnidadesModule {}
