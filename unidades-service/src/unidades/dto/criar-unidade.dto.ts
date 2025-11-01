import {
  IsNotEmpty,
  IsString,
  IsOptional,
  MinLength,
} from 'class-validator';

export class CriarUnidadeDto {
  @IsString()
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @MinLength(3, { message: 'Nome deve ter pelo menos 3 caracteres' })
  nome: string;

  @IsString()
  @IsOptional()
  descricao?: string;

  @IsString()
  @IsNotEmpty({ message: 'CEP é obrigatório' })
  cep: string;

  @IsString()
  @IsNotEmpty({ message: 'Rua é obrigatória' })
  rua: string;

  @IsString()
  @IsNotEmpty({ message: 'Número é obrigatório' })
  numero: string;

  @IsString()
  @IsNotEmpty({ message: 'Bairro é obrigatório' })
  bairro: string;

  @IsString()
  @IsNotEmpty({ message: 'Cidade é obrigatória' })
  cidade: string;

  @IsString()
  @IsNotEmpty({ message: 'Estado é obrigatório' })
  estado: string;
}
