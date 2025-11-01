import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { CacheModule } from "@nestjs/cache-manager";
import { RelatoriosController } from "./relatorios.controller";
import { RelatoriosService } from "./relatorios.service";
import { Movimentacao } from "./entities/movimentacao.entity";
import { Produto } from "./entities/produto.entity";
import { Categoria } from "./entities/categoria.entity";
import { Unidade } from "./entities/unidade.entity";
import { Usuario } from "./entities/usuario.entity";
import { RedisSubscriber } from "./utils/redis-subscriber.service";

@Module({
  imports: [
    SequelizeModule.forFeature([
      Movimentacao,
      Produto,
      Categoria,
      Unidade,
      Usuario,
    ]),
    CacheModule.register(),
  ],
  controllers: [RelatoriosController],
  providers: [RelatoriosService, RedisSubscriber],
})
export class RelatoriosModule {}
