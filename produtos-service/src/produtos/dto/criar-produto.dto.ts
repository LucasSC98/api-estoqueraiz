import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsNumber,
  Min,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CriarProdutoDto {
  @IsString()
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  nome: string;

  @IsString()
  @IsOptional()
  descricao?: string;

  @IsString()
  @IsOptional()
  codigo_barras?: string;

  @IsNumber()
  @IsNotEmpty({ message: 'Quantidade em estoque é obrigatória' })
  @Min(0, { message: 'Quantidade em estoque não pode ser negativa' })
  @Type(() => Number)
  quantidade_estoque: number;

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
  @IsNotEmpty({ message: 'Categoria é obrigatória' })
  @Type(() => Number)
  categoria_id: number;

  @IsNumber()
  @IsNotEmpty({ message: 'Unidade é obrigatória' })
  @Type(() => Number)
  unidade_id: number;
}
