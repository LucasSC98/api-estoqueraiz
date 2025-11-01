import { Module } from "@nestjs/common";
import { SequelizeModule } from "@nestjs/sequelize";
import { MovimentacoesController } from "./movimentacoes.controller";
import { MovimentacoesService } from "./movimentacoes.service";
import { RedisPublisher } from "./utils/redis-publisher.service";
import { Movimentacao } from "./entities/movimentacao.entity";
import { Produto } from "./entities/produto.entity";
import { Usuario } from "./entities/usuario.entity";
import { Unidade } from "./entities/unidade.entity";

@Module({
  imports: [
    SequelizeModule.forFeature([Movimentacao, Produto, Usuario, Unidade]),
  ],
  controllers: [MovimentacoesController],
  providers: [MovimentacoesService, RedisPublisher],
})
export class MovimentacoesModule {}
