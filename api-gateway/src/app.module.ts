import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./auth/auth.module";
import { UsuariosModule } from "./usuarios/usuarios.module";
import { UnidadesModule } from "./unidades/unidades.module";
import { ProdutosModule } from "./produtos/produtos.module";
import { MovimentacoesModule } from "./movimentacoes/movimentacoes.module";
import { RelatoriosModule } from "./relatorios/relatorios.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    AuthModule,
    UsuariosModule,
    UnidadesModule,
    ProdutosModule,
    MovimentacoesModule,
    RelatoriosModule,
  ],
})
export class AppModule {}
