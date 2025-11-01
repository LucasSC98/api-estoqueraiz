import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import { Produto } from "./produto.entity";
import { Usuario } from "./usuario.entity";
import { Unidade } from "./unidade.entity";

@Table({
  tableName: "movimentacoes",
  timestamps: true,
  createdAt: "criado_em",
  updatedAt: "atualizado_em",
})
export class Movimentacao extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.ENUM("ENTRADA", "SAIDA", "TRANSFERENCIA", "AJUSTE"),
    allowNull: false,
  })
  tipo: string;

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

  @ForeignKey(() => Produto)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  produto_id: number;

  @BelongsTo(() => Produto)
  produto: Produto;

  @ForeignKey(() => Usuario)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  usuario_id: number;

  @BelongsTo(() => Usuario)
  usuario: Usuario;

  @ForeignKey(() => Unidade)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  unidade_origem_id: number;

  @BelongsTo(() => Unidade, "unidade_origem_id")
  unidade_origem: Unidade;

  @ForeignKey(() => Unidade)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  unidade_destino_id: number;

  @BelongsTo(() => Unidade, "unidade_destino_id")
  unidade_destino: Unidade;
}
