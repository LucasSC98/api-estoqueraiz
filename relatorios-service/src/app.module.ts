import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { SequelizeModule } from "@nestjs/sequelize";
import { CacheModule } from "@nestjs/cache-manager";
import { redisConfig } from "./config/redis.config";
import { RelatoriosModule } from "./relatorios/relatorios.module";
import { Movimentacao } from "./relatorios/entities/movimentacao.entity";
import { Produto } from "./relatorios/entities/produto.entity";
import { Categoria } from "./relatorios/entities/categoria.entity";
import { Unidade } from "./relatorios/entities/unidade.entity";
import { Usuario } from "./relatorios/entities/usuario.entity";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    CacheModule.register(redisConfig),
    SequelizeModule.forRoot({
      dialect: "postgres",
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || "postgres",
      password: process.env.DB_PASS || "postgres",
      database: process.env.DB_NAME || "estoque_raiz",
      uri: process.env.DATABASE_URL || "none",
      models: [Movimentacao, Produto, Categoria, Unidade, Usuario],
      autoLoadModels: true,
      synchronize: false,
      logging: false,
    }),
    RelatoriosModule,
  ],
})
export class AppModule {}
