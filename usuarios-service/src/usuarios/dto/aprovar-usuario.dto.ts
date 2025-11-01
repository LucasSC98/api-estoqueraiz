import { IsNotEmpty, IsIn, IsNumber } from 'class-validator';

export class AprovarUsuarioDto {
  @IsNotEmpty({ message: 'Cargo é obrigatório' })
  @IsIn(['estoquista', 'financeiro'], { message: 'Cargo deve ser estoquista ou financeiro' })
  cargo: 'estoquista' | 'financeiro';

  @IsNotEmpty({ message: 'Unidade é obrigatória' })
  @IsNumber({}, { message: 'Unidade ID deve ser um número' })
  unidade_id: number;
}
