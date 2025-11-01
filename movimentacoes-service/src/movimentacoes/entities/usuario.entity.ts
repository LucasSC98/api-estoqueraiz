import { Table, Column, Model, DataType } from "sequelize-typescript";

@Table({
  tableName: "usuarios",
  timestamps: false,
})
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
    type: DataType.STRING(14),
    allowNull: false,
    unique: true,
  })
  cpf: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  senha: string;

  @Column({
    type: DataType.ENUM("gerente", "estoquista", "financeiro"),
    allowNull: true,
  })
  cargo: "gerente" | "estoquista" | "financeiro";

  @Column({
    type: DataType.ENUM("pendente", "aprovado", "rejeitado"),
    allowNull: false,
    defaultValue: "pendente",
  })
  status: "pendente" | "aprovado" | "rejeitado";

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  unidade_id: number;
}
