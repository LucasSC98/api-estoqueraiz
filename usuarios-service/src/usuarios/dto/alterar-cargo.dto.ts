import { IsNotEmpty, IsIn } from 'class-validator';

export class AlterarCargoDto {
  @IsNotEmpty({ message: 'Cargo é obrigatório' })
  @IsIn(['gerente', 'estoquista', 'financeiro'], {
    message: 'Cargo deve ser gerente, estoquista ou financeiro',
  })
  cargo: 'gerente' | 'estoquista' | 'financeiro';
}
