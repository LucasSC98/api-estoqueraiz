import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";

@Table({
  tableName: "movimentacoes",
  timestamps: true,
  createdAt: "criado_em",
  updatedAt: "atualizado_em",
})
export class Movimentacao extends Model {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @Column({
    type: DataType.ENUM("ENTRADA", "SAIDA", "TRANSFERENCIA", "AJUSTE"),
    allowNull: false,
  })
  tipo: "ENTRADA" | "SAIDA" | "TRANSFERENCIA" | "AJUSTE";

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  quantidade: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  data_movimentacao: Date;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  observacao: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  documento: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  produto_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  usuario_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  unidade_origem_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  unidade_destino_id: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    field: "criado_em",
  })
  criado_em: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    field: "atualizado_em",
  })
  atualizado_em: Date;
}
