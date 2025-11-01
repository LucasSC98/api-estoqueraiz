import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CategoriasController } from './categorias.controller';
import { CategoriasService } from './categorias.service';
import { Categoria } from './entities/categoria.entity';
import { JwtUtils } from '../produtos/utils/jwt.utils';
import { AuthGuard } from '../produtos/guards/auth.guard';

@Module({
  imports: [SequelizeModule.forFeature([Categoria])],
  controllers: [CategoriasController],
  providers: [CategoriasService, JwtUtils, AuthGuard],
  exports: [CategoriasService],
})
export class CategoriasModule {}
