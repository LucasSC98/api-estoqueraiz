import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import { Unidade } from "./unidade.entity";

@Table({
  tableName: "usuarios",
  timestamps: true,
  createdAt: "criado_em",
  updatedAt: "atualizado_em",
})
export class Usuario extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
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
    type: DataType.ENUM("gerente", "funcionario"),
    allowNull: false,
  })
  cargo: string;

  @Column({
    type: DataType.ENUM("ATIVO", "INATIVO"),
    allowNull: false,
    defaultValue: "ATIVO",
  })
  status: string;

  @ForeignKey(() => Unidade)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  unidade_id: number;

  @BelongsTo(() => Unidade)
  unidade: Unidade;
}
