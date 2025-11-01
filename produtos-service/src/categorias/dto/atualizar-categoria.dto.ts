import {
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class AtualizarCategoriaDto {
  @IsString()
  @IsOptional()
  @MinLength(3, { message: 'Nome deve ter pelo menos 3 caracteres' })
  nome?: string;

  @IsString()
  @IsOptional()
  descricao?: string;
}
