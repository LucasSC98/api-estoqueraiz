import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import { Categoria } from "./categoria.entity";
import { Unidade } from "./unidade.entity";

@Table({
  tableName: "produtos",
  timestamps: true,
  createdAt: "criado_em",
  updatedAt: "atualizado_em",
})
export class Produto extends Model {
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
    type: DataType.TEXT,
    allowNull: true,
  })
  descricao: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  preco_venda: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
  })
  preco_custo: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  quantidade_estoque: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  estoque_minimo: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  codigo_barras: string;

  @Column({
    type: DataType.ENUM("ATIVO", "INATIVO", "PENDENTE"),
    allowNull: false,
    defaultValue: "PENDENTE",
  })
  status: string;

  @ForeignKey(() => Categoria)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  categoria_id: number;

  @BelongsTo(() => Categoria)
  categoria: Categoria;

  @ForeignKey(() => Unidade)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  unidade_id: number;

  @BelongsTo(() => Unidade)
  unidade: Unidade;
}
