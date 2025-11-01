import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { SequelizeModule } from "@nestjs/sequelize";
import { MovimentacoesModule } from "./movimentacoes/movimentacoes.module";
import { Movimentacao } from "./movimentacoes/entities/movimentacao.entity";
import { Produto } from "./movimentacoes/entities/produto.entity";
import { Usuario } from "./movimentacoes/entities/usuario.entity";
import { Unidade } from "./movimentacoes/entities/unidade.entity";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    SequelizeModule.forRoot({
      dialect: "postgres",
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || "postgres",
      password: process.env.DB_PASS || "postgres",
      database: process.env.DB_NAME || "estoque_raiz",
      uri: process.env.DATABASE_URL || "none",
      models: [Movimentacao, Produto, Usuario, Unidade],
      autoLoadModels: true,
      synchronize: false,
      logging: false,
    }),
    MovimentacoesModule,
  ],
})
export class AppModule {}
