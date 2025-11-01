import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import { Categoria } from "../../categorias/entities/categoria.entity";

@Table({
  tableName: "produtos",
  timestamps: true,
  createdAt: "criado_em",
  updatedAt: "atualizado_em",
})
export class Produto extends Model {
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
    type: DataType.TEXT,
    allowNull: true,
  })
  descricao: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    unique: true,
  })
  codigo_barras: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0,
  })
  preco_custo: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0,
  })
  preco_venda: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  quantidade_estoque: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 1,
  })
  quantidade_minima: number;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  data_validade: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  lote: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  localizacao: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  imagem_url: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  ativo: boolean;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    defaultValue: "pendente",
    field: "statusProduto", // Nome da coluna no banco
  })
  status_produto: string;

  @ForeignKey(() => Categoria)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  categoria_id: number;

  @BelongsTo(() => Categoria)
  categoria: Categoria;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  unidade_id: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  usuario_id: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  criado_em: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  atualizado_em: Date;
}
