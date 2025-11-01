import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  BeforeCreate,
  BeforeUpdate,
} from 'sequelize-typescript';
import * as bcrypt from 'bcrypt';
import { Unidade } from './unidade.entity';

@Table({ tableName: 'usuarios', timestamps: false })
export class Usuario extends Model {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  nome: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  email: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  senha: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  cpf: string;

  @Column({
    type: DataType.ENUM('pendente', 'aprovado', 'rejeitado'),
    allowNull: false,
    defaultValue: 'pendente',
  })
  status: 'pendente' | 'aprovado' | 'rejeitado';

  @Column({
    type: DataType.ENUM('gerente', 'estoquista', 'financeiro'),
    allowNull: true,
    defaultValue: null,
  })
  cargo: 'gerente' | 'estoquista' | 'financeiro' | null;

  @ForeignKey(() => Unidade)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  unidade_id: number | null;

  @BelongsTo(() => Unidade)
  unidade: Unidade;

  // Método para verificar senha
  async verificarSenha(senha: string): Promise<boolean> {
    return bcrypt.compare(senha, this.senha);
  }

  // Hook para hash de senha antes de criar
  @BeforeCreate
  static async hashPasswordBeforeCreate(usuario: Usuario) {
    if (usuario.senha && !usuario.senha.startsWith('$2b$')) {
      usuario.senha = await bcrypt.hash(usuario.senha, 10);
    }
  }

  // Hook para hash de senha antes de atualizar
  @BeforeUpdate
  static async hashPasswordBeforeUpdate(usuario: Usuario) {
    if (usuario.changed('senha')) {
      usuario.senha = await bcrypt.hash(usuario.senha, 10);
    }
  }

  // Método para verificar se pode acessar todas unidades
  podeAcessarTodasUnidades(): boolean {
    return this.cargo === 'gerente';
  }

  // Método para verificar se está aprovado
  estaAprovado(): boolean {
    return this.status === 'aprovado';
  }

  // Override toJSON para remover senha da resposta
  toJSON() {
    const values = Object.assign({}, this.get());
    delete values.senha;
    return values;
  }
}
