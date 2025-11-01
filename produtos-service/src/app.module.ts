import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { SequelizeModule } from "@nestjs/sequelize";
import { CacheModule } from "@nestjs/cache-manager";
import { redisConfig } from "./config/redis.config";
import { ProdutosModule } from "./produtos/produtos.module";
import { CategoriasModule } from "./categorias/categorias.module";
import { Produto } from "./produtos/entities/produto.entity";
import { Categoria } from "./categorias/entities/categoria.entity";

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
      models: [Produto, Categoria],
      autoLoadModels: true,
      synchronize: false,
      logging: false,
    }),
    ProdutosModule,
    CategoriasModule,
  ],
})
export class AppModule {}
