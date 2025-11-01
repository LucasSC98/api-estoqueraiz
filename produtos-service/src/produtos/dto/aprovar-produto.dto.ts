import {
  IsNotEmpty,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AprovarProdutoDto {
  @IsNumber()
  @IsNotEmpty({ message: 'Preço de custo é obrigatório' })
  @Min(0, { message: 'Preço de custo não pode ser negativo' })
  @Type(() => Number)
  preco_custo: number;

  @IsNumber()
  @IsNotEmpty({ message: 'Preço de venda é obrigatório' })
  @Min(0, { message: 'Preço de venda não pode ser negativo' })
  @Type(() => Number)
  preco_venda: number;
}
