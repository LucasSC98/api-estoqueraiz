import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { CacheModule } from "@nestjs/cache-manager";
import { ProdutosController } from "./produtos.controller";
import { ProdutosService } from "./produtos.service";
import { Produto } from "./entities/produto.entity";
import { Categoria } from "../categorias/entities/categoria.entity";
import { JwtUtils } from "./utils/jwt.utils";
import { ValidacoesService } from "./utils/validacoes.service";
import { AuthGuard } from "./guards/auth.guard";

@Module({
  imports: [
    SequelizeModule.forFeature([Produto, Categoria]),
    CacheModule.register(),
  ],
  controllers: [ProdutosController],
  providers: [ProdutosService, JwtUtils, ValidacoesService, AuthGuard],
  exports: [ProdutosService, JwtUtils],
})
export class ProdutosModule {}
