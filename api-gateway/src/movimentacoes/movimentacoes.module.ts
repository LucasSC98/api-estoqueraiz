import { Module } from "@nestjs/common";
import { MovimentacoesController } from "./movimentacoes.controller";
import { MovimentacoesService } from "./movimentacoes.service";
import { SharedModule } from "../shared/shared.module";

@Module({
  imports: [SharedModule],
  controllers: [MovimentacoesController],
  providers: [MovimentacoesService],
})
export class MovimentacoesModule {}
