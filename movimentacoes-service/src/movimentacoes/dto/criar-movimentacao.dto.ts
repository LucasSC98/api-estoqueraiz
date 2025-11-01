import { IsEnum, IsInt, IsOptional, IsString, Min } from "class-validator";

export class CriarMovimentacaoDto {
  @IsEnum(["ENTRADA", "SAIDA", "TRANSFERENCIA", "AJUSTE"])
  tipo: "ENTRADA" | "SAIDA" | "TRANSFERENCIA" | "AJUSTE";

  @IsInt()
  @Min(1, { message: "Quantidade deve ser maior que zero" })
  quantidade: number;

  @IsInt()
  produto_id: number;

  @IsOptional()
  @IsInt()
  unidade_origem_id?: number;

  @IsOptional()
  @IsInt()
  unidade_destino_id?: number;

  @IsOptional()
  @IsString()
  observacao?: string;

  @IsOptional()
  @IsString()
  documento?: string;
}
