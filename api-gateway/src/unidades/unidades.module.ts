import { Module } from "@nestjs/common";
import { UnidadesController } from "./unidades.controller";
import { UnidadesService } from "./unidades.service";
import { SharedModule } from "../shared/shared.module";

@Module({
  imports: [SharedModule],
  controllers: [UnidadesController],
  providers: [UnidadesService],
})
export class UnidadesModule {}
