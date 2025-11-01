import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { SequelizeModule } from "@nestjs/sequelize";
import { UnidadesModule } from "./unidades/unidades.module";
import { Unidade } from "./unidades/entities/unidade.entity";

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
      models: [Unidade],
      autoLoadModels: true,
      synchronize: true,
      logging: false,
    }),
    UnidadesModule,
  ],
})
export class AppModule {}
