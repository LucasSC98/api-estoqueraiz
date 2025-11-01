import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel, InjectConnection } from "@nestjs/sequelize";
import { Sequelize } from "sequelize-typescript";
import { Categoria } from "./entities/categoria.entity";
import { CriarCategoriaDto } from "./dto/criar-categoria.dto";
import { AtualizarCategoriaDto } from "./dto/atualizar-categoria.dto";

@Injectable()
export class CategoriasService {
  constructor(
    @InjectModel(Categoria)
    private categoriaModel: typeof Categoria,
    @InjectConnection()
    private sequelize: Sequelize
  ) {}

  async buscarTodas(): Promise<Categoria[]> {
    try {
      return await this.categoriaModel.findAll({
        order: [["nome", "ASC"]],
      });
    } catch (error) {
      throw new BadRequestException("Erro ao buscar categorias");
    }
  }

  async buscarPorId(id: number): Promise<Categoria> {
    const categoria = await this.categoriaModel.findByPk(id);

    if (!categoria) {
      throw new NotFoundException("Categoria não encontrada");
    }

    return categoria;
  }

  async criar(
    criarCategoriaDto: CriarCategoriaDto,
    usuarioAuth: any
  ): Promise<Categoria> {
    const transaction = await this.sequelize.transaction();

    try {
      // Apenas gerente pode criar
      if (usuarioAuth.cargo !== "gerente") {
        await transaction.rollback();
        throw new ForbiddenException("Apenas gerentes podem criar categorias");
      }

      // Validar nome único
      const nomeExists = await this.categoriaModel.findOne({
        where: { nome: criarCategoriaDto.nome },
      });

      if (nomeExists) {
        await transaction.rollback();
        throw new BadRequestException("Categoria com este nome já existe");
      }

      const novaCategoria = await this.categoriaModel.create(
        { ...criarCategoriaDto },
        { transaction }
      );

      await transaction.commit();
      return novaCategoria;
    } catch (error) {
      await transaction.rollback();
      if (
        error instanceof BadRequestException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new BadRequestException(
        "Erro ao criar categoria: " +
          (error instanceof Error ? error.message : String(error))
      );
    }
  }

  async atualizar(
    id: number,
    atualizarCategoriaDto: AtualizarCategoriaDto,
    usuarioAuth: any
  ): Promise<Categoria> {
    const transaction = await this.sequelize.transaction();

    try {
      // Apenas gerente pode atualizar
      if (usuarioAuth.cargo !== "gerente") {
        await transaction.rollback();
        throw new ForbiddenException(
          "Apenas gerentes podem atualizar categorias"
        );
      }

      const categoria = await this.categoriaModel.findByPk(id, { transaction });

      if (!categoria) {
        await transaction.rollback();
        throw new NotFoundException("Categoria não encontrada");
      }

      // Validar nome único (se mudar)
      if (
        atualizarCategoriaDto.nome &&
        atualizarCategoriaDto.nome !== categoria.nome
      ) {
        const nomeExists = await this.categoriaModel.findOne({
          where: { nome: atualizarCategoriaDto.nome },
        });

        if (nomeExists) {
          await transaction.rollback();
          throw new BadRequestException("Categoria com este nome já existe");
        }
      }

      await categoria.update(atualizarCategoriaDto, { transaction });
      await transaction.commit();

      return categoria;
    } catch (error) {
      await transaction.rollback();
      if (
        error instanceof BadRequestException ||
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException(
        "Erro ao atualizar categoria: " +
          (error instanceof Error ? error.message : String(error))
      );
    }
  }

  async deletar(id: number, usuarioAuth: any): Promise<{ message: string }> {
    const transaction = await this.sequelize.transaction();

    try {
      // Apenas gerente pode deletar
      if (usuarioAuth.cargo !== "gerente") {
        await transaction.rollback();
        throw new ForbiddenException(
          "Apenas gerentes podem deletar categorias"
        );
      }

      const categoria = await this.categoriaModel.findByPk(id, { transaction });

      if (!categoria) {
        await transaction.rollback();
        throw new NotFoundException("Categoria não encontrada");
      }

      // Hard delete
      await categoria.destroy({ transaction });
      await transaction.commit();

      return { message: "Categoria deletada com sucesso" };
    } catch (error) {
      await transaction.rollback();
      if (
        error instanceof BadRequestException ||
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException(
        "Erro ao deletar categoria: " +
          (error instanceof Error ? error.message : String(error))
      );
    }
  }
}
