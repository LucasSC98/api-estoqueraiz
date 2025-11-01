import {
  IsOptional,
  IsString,
  IsNumber,
  Min,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AtualizarProdutoDto {
  @IsString()
  @IsOptional()
  nome?: string;

  @IsString()
  @IsOptional()
  descricao?: string;

  @IsString()
  @IsOptional()
  codigo_barras?: string;

  @IsNumber()
  @IsOptional()
  @Min(0, { message: 'Quantidade em estoque não pode ser negativa' })
  @Type(() => Number)
  quantidade_estoque?: number;

  @IsNumber()
  @IsOptional()
  @Min(1, { message: 'Quantidade mínima deve ser pelo menos 1' })
  @Type(() => Number)
  quantidade_minima?: number;

  @IsOptional()
  @Type(() => Date)
  data_validade?: Date;

  @IsString()
  @IsOptional()
  lote?: string;

  @IsString()
  @IsOptional()
  localizacao?: string;

  @IsString()
  @IsOptional()
  imagem_url?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  categoria_id?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  unidade_id?: number;
}
