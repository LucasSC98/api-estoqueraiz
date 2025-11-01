import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from './auth/auth.module';
import { Usuario } from './auth/entities/usuario.entity';
import { Unidade } from './auth/entities/unidade.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    SequelizeModule.forRoot({
      dialect: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASS || 'postgres',
      database: process.env.DB_NAME || 'estoque_raiz',
      uri: process.env.DATABASE_URL || 'none',
      models: [Usuario, Unidade],
      autoLoadModels: true,
      synchronize: false,
      logging: false,
    }),
    AuthModule,
  ],
})
export class AppModule {}
