import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Unidade } from './entities/unidade.entity';
import { CriarUnidadeDto } from './dto/criar-unidade.dto';
import { AtualizarUnidadeDto } from './dto/atualizar-unidade.dto';
import { ValidacoesService } from './utils/validacoes.service';

@Injectable()
export class UnidadesService {
  constructor(
    @InjectModel(Unidade)
    private unidadeModel: typeof Unidade,
    private validacoesService: ValidacoesService,
  ) {}

  async buscarTodas(): Promise<Unidade[]> {
    try {
      return await this.unidadeModel.findAll();
    } catch (error) {
      throw new BadRequestException('Erro ao buscar unidades');
    }
  }

  async buscarPorId(id: number): Promise<Unidade> {
    if (!this.validacoesService.valorPositivo(id)) {
      throw new BadRequestException('ID deve ser um número positivo');
    }

    const unidade = await this.unidadeModel.findByPk(id);

    if (!unidade) {
      throw new NotFoundException('Unidade não encontrada');
    }

    return unidade;
  }

  async criar(
    criarUnidadeDto: CriarUnidadeDto,
    usuarioId: number,
    usuarioCargo: string,
  ): Promise<Unidade> {
    // Validar permissão
    if (usuarioCargo !== 'gerente') {
      throw new ForbiddenException(
        'Apenas gerentes podem criar unidades',
      );
    }

    // Validar campos obrigatórios
    const camposFaltando = this.validacoesService.validarCamposObrigatorios(
      criarUnidadeDto,
      ['nome', 'rua', 'numero', 'bairro', 'cidade', 'estado', 'cep'],
    );

    if (camposFaltando.length > 0) {
      throw new BadRequestException(
        `Campos obrigatórios faltando: ${camposFaltando.join(', ')}`,
      );
    }

    // Validar se CEP já existe
    const unidadeExistente = await this.unidadeModel.findOne({
      where: { cep: criarUnidadeDto.cep },
    });

    if (unidadeExistente) {
      throw new BadRequestException('CEP já cadastrado');
    }

    try {
      const novaUnidade = await this.unidadeModel.create({
        ...criarUnidadeDto,
      });

      return novaUnidade;
    } catch (error) {
      throw new BadRequestException(
        'Erro ao criar unidade: ' + error.message,
      );
    }
  }

  async atualizar(
    id: number,
    atualizarUnidadeDto: AtualizarUnidadeDto,
    usuarioCargo: string,
  ): Promise<Unidade> {
    // Validar permissão
    if (usuarioCargo !== 'gerente') {
      throw new ForbiddenException(
        'Apenas gerentes podem atualizar unidades',
      );
    }

    // Buscar unidade
    const unidade = await this.buscarPorId(id);

    // Validar se CEP já existe (se for alterado)
    if (atualizarUnidadeDto.cep && atualizarUnidadeDto.cep !== unidade.cep) {
      const unidadeExistente = await this.unidadeModel.findOne({
        where: { cep: atualizarUnidadeDto.cep },
      });

      if (unidadeExistente) {
        throw new BadRequestException('CEP já cadastrado');
      }
    }

    try {
      await unidade.update(atualizarUnidadeDto);
      return unidade;
    } catch (error) {
      throw new BadRequestException(
        'Erro ao atualizar unidade: ' + error.message,
      );
    }
  }

  async deletar(id: number, usuarioCargo: string): Promise<{ message: string }> {
    // Validar permissão
    if (usuarioCargo !== 'gerente') {
      throw new ForbiddenException(
        'Apenas gerentes podem deletar unidades',
      );
    }

    // Buscar unidade
    const unidade = await this.buscarPorId(id);

    try {
      await unidade.destroy();
      return { message: 'Unidade deletada com sucesso' };
    } catch (error) {
      throw new BadRequestException(
        'Erro ao deletar unidade: ' + error.message,
      );
    }
  }
}
