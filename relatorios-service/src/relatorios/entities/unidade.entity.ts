import { Table, Column, Model, DataType } from "sequelize-typescript";

@Table({
  tableName: "unidades",
  timestamps: true,
  createdAt: "criado_em",
  updatedAt: "atualizado_em",
})
export class Unidade extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  nome: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  endereco: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  telefone: string;

  @Column({
    type: DataType.ENUM("ATIVA", "INATIVA"),
    allowNull: false,
    defaultValue: "ATIVA",
  })
  status: string;
}
