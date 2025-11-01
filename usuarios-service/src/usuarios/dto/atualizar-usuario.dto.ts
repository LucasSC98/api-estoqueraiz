import { IsOptional, IsEmail, IsString, MinLength, Matches } from 'class-validator';

export class AtualizarUsuarioDto {
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Nome deve ter pelo menos 3 caracteres' })
  nome?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email inválido' })
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'Senha deve ter pelo menos 6 caracteres' })
  @Matches(/^(?=.*[A-Z])(?=.*\d).{6,}$/, {
    message: 'Senha deve ter pelo menos 6 caracteres, incluindo uma letra maiúscula e um número',
  })
  senha?: string;

  @IsOptional()
  @IsString()
  cpf?: string;
}
