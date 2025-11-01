import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Usuario } from './entities/usuario.entity';
import { Unidade } from './entities/unidade.entity';
import { CriarUsuarioDto } from './dto/criar-usuario.dto';
import { AtualizarUsuarioDto } from './dto/atualizar-usuario.dto';
import { AprovarUsuarioDto } from './dto/aprovar-usuario.dto';
import { AlterarCargoDto } from './dto/alterar-cargo.dto';
import { EmailService } from './utils/email.service';
import { ValidacoesService } from './utils/validacoes.service';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario)
    private usuarioModel: typeof Usuario,
    @InjectModel(Unidade)
    private unidadeModel: typeof Unidade,
    private sequelize: Sequelize,
    private emailService: EmailService,
    private validacoesService: ValidacoesService,
  ) {}

  // Buscar todos os usuários
  async buscarTodos() {
    try {
      const usuarios = await this.usuarioModel.findAll({
        include: [
          {
            model: this.unidadeModel,
            as: 'unidade',
          },
        ],
      });
      return usuarios;
    } catch (error) {
      throw new HttpException(
        {
          message: 'Erro ao buscar usuários',
          error: error instanceof Error ? error.message : String(error),
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Buscar usuário por ID
  async buscarPorId(id: number) {
    try {
      const usuario = await this.usuarioModel.findByPk(id, {
        include: [
          {
            model: this.unidadeModel,
            as: 'unidade',
          },
        ],
      });

      if (!usuario) {
        throw new HttpException(
          { message: 'Usuário não encontrado' },
          HttpStatus.NOT_FOUND,
        );
      }

      return usuario;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        {
          message: 'Erro ao buscar usuário',
          error: error instanceof Error ? error.message : String(error),
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Criar novo usuário (cadastro público)
  async criar(criarUsuarioDto: CriarUsuarioDto) {
    const transaction = await this.sequelize.transaction();

    try {
      const { nome, email, senha, cpf } = criarUsuarioDto;

      // Validar campos obrigatórios
      const camposObrigatorios = ['nome', 'email', 'senha', 'cpf'];
      const camposFaltando = this.validacoesService.validarCamposObrigatorios(
        { nome, email, senha, cpf },
        camposObrigatorios,
      );

      if (camposFaltando.length > 0) {
        await transaction.rollback();
        throw new HttpException(
          {
            message: `Campos obrigatórios faltando: ${camposFaltando.join(', ')}`,
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Validar tamanho do nome
      if (nome.length < 3) {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Nome deve ter pelo menos 3 caracteres' },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Verificar se email já existe
      const usuarioExistente = await this.usuarioModel.findOne({
        where: { email },
      });
      if (usuarioExistente) {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Email já está em uso' },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Verificar se CPF já existe
      const cpfExistente = await this.usuarioModel.findOne({ where: { cpf } });
      if (cpfExistente) {
        await transaction.rollback();
        throw new HttpException(
          { message: 'CPF já está em uso' },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Criar usuário com status pendente
      const novoUsuario = await this.usuarioModel.create(
        {
          nome,
          email,
          senha,
          cpf,
          status: 'pendente',
          cargo: null,
          unidade_id: null,
        },
        { transaction },
      );

      await transaction.commit();

      // Enviar email de boas-vindas (não aguarda)
      this.emailService
        .enviarEmail(
          novoUsuario.email,
          'Bem-vindo ao Sistema Estoque Raiz - Agrológica',
          `Olá ${novoUsuario.nome},\n\nSua conta foi criada com sucesso no sistema de estoque da Agrológica!\n\nSua conta está aguardando aprovação do gerente. Você receberá uma notificação assim que for aprovado.\n\nEmail: ${email}\n\nAcesse o sistema mobile após aprovação.`,
        )
        .catch(console.error);

      return {
        message:
          'Usuário criado com sucesso. Conta aguardando aprovação do gerente.',
        usuario: {
          id: novoUsuario.id,
          nome: novoUsuario.nome,
          email: novoUsuario.email,
          status: novoUsuario.status,
        },
      };
    } catch (error) {
      await transaction.rollback();
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        {
          message: 'Erro ao criar usuário',
          error: error instanceof Error ? error.message : String(error),
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Listar usuários pendentes (apenas gerentes)
  async buscarPendentes(usuarioAuth: any) {
    try {
      // Verificar se é gerente
      if (usuarioAuth.cargo !== 'gerente') {
        throw new HttpException(
          {
            message:
              'Acesso negado: apenas gerentes podem visualizar usuários pendentes',
          },
          HttpStatus.FORBIDDEN,
        );
      }

      const usuariosPendentes = await this.usuarioModel.findAll({
        where: { status: 'pendente' },
        attributes: ['id', 'nome', 'email', 'cpf', 'status'],
        order: [['nome', 'ASC']],
      });

      return usuariosPendentes;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        {
          message: 'Erro ao listar usuários pendentes',
          error: error instanceof Error ? error.message : String(error),
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Aprovar usuário (apenas gerentes)
  async aprovar(
    id: number,
    aprovarUsuarioDto: AprovarUsuarioDto,
    usuarioAuth: any,
  ) {
    const transaction = await this.sequelize.transaction();

    try {
      // Verificar se é gerente
      if (usuarioAuth.cargo !== 'gerente') {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Acesso negado: apenas gerentes podem aprovar usuários' },
          HttpStatus.FORBIDDEN,
        );
      }

      const { cargo, unidade_id } = aprovarUsuarioDto;

      // Validar campos obrigatórios
      const camposObrigatorios = ['cargo', 'unidade_id'];
      const camposFaltando = this.validacoesService.validarCamposObrigatorios(
        { cargo, unidade_id },
        camposObrigatorios,
      );

      if (camposFaltando.length > 0) {
        await transaction.rollback();
        throw new HttpException(
          {
            message: `Campos obrigatórios faltando: ${camposFaltando.join(', ')}`,
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Validar cargo
      if (!['estoquista', 'financeiro'].includes(cargo)) {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Cargo deve ser estoquista ou financeiro' },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Validar existência de unidade
      const unidade = await this.unidadeModel.findByPk(unidade_id);
      if (!unidade) {
        await transaction.rollback();
        throw new HttpException(
          {
            message:
              'Unidade não foi encontrado(a). Verifique seu campo: unidade_id e tente novamente.',
          },
          HttpStatus.NOT_FOUND,
        );
      }

      // Buscar usuário
      const usuario = await this.usuarioModel.findByPk(id);
      if (!usuario) {
        await transaction.rollback();
        throw new HttpException(
          {
            message:
              'Usuário não foi encontrado(a). Verifique seu campo: usuário_id e tente novamente.',
          },
          HttpStatus.NOT_FOUND,
        );
      }

      if (usuario.status !== 'pendente') {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Usuário pendente não encontrado' },
          HttpStatus.NOT_FOUND,
        );
      }

      // Aprovar usuário
      await usuario.update(
        {
          status: 'aprovado',
          cargo,
          unidade_id,
        },
        { transaction },
      );

      await transaction.commit();

      // Enviar email de aprovação
      this.emailService
        .enviarEmail(
          usuario.email,
          'Conta Aprovada - Sistema Estoque Raiz',
          `Olá ${usuario.nome},\n\nSua conta foi aprovada pelo gerente!\n\nCargo: ${cargo}\nUnidade: ${unidade.nome}\n\nAgora você pode acessar o sistema mobile.`,
        )
        .catch(console.error);

      return {
        message: 'Usuário aprovado com sucesso',
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          cargo: usuario.cargo,
          unidade_id: usuario.unidade_id,
          status: usuario.status,
        },
      };
    } catch (error) {
      await transaction.rollback();
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        {
          message: 'Erro ao aprovar usuário',
          error: error instanceof Error ? error.message : String(error),
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Atualizar usuário
  async atualizar(id: number, atualizarUsuarioDto: AtualizarUsuarioDto) {
    const transaction = await this.sequelize.transaction();

    try {
      const { nome, email, senha, cpf } = atualizarUsuarioDto;

      // Buscar usuário
      const usuario = await this.usuarioModel.findByPk(id);
      if (!usuario) {
        await transaction.rollback();
        throw new HttpException(
          {
            message:
              'Usuário não foi encontrado(a). Verifique seu campo: usuário_id e tente novamente.',
          },
          HttpStatus.NOT_FOUND,
        );
      }

      // Validar tamanho do nome
      if (nome && nome.length < 3) {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Nome deve ter pelo menos 3 caracteres' },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Verificar se email já existe (se foi alterado)
      if (email && email !== usuario.email) {
        const usuarioExistente = await this.usuarioModel.findOne({
          where: { email },
        });
        if (usuarioExistente) {
          await transaction.rollback();
          throw new HttpException(
            { message: 'Email já está em uso' },
            HttpStatus.BAD_REQUEST,
          );
        }
      }

      // Verificar se CPF já existe (se foi alterado)
      if (cpf && cpf !== usuario.cpf) {
        const cpfExistente = await this.usuarioModel.findOne({
          where: { cpf },
        });
        if (cpfExistente) {
          await transaction.rollback();
          throw new HttpException(
            { message: 'CPF já está em uso' },
            HttpStatus.BAD_REQUEST,
          );
        }
      }

      // Preparar dados para atualização
      const dadosAtualizacao: any = {};
      if (nome) dadosAtualizacao.nome = nome;
      if (email) dadosAtualizacao.email = email;
      if (cpf) dadosAtualizacao.cpf = cpf;
      if (senha) dadosAtualizacao.senha = senha;

      // Atualizar usuário
      await usuario.update(dadosAtualizacao, { transaction });

      await transaction.commit();

      return {
        message: 'Usuário atualizado com sucesso',
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          cpf: usuario.cpf,
          status: usuario.status,
          cargo: usuario.cargo,
          unidade_id: usuario.unidade_id,
        },
      };
    } catch (error) {
      await transaction.rollback();
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        {
          message: 'Erro ao atualizar usuário',
          error: error instanceof Error ? error.message : String(error),
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Deletar usuário
  async deletar(id: number) {
    const transaction = await this.sequelize.transaction();

    try {
      // Buscar usuário
      const usuario = await this.usuarioModel.findByPk(id);
      if (!usuario) {
        await transaction.rollback();
        throw new HttpException(
          {
            message:
              'Usuário não foi encontrado(a). Verifique seu campo: usuário_id e tente novamente.',
          },
          HttpStatus.NOT_FOUND,
        );
      }

      // Deletar usuário
      await usuario.destroy({ transaction });

      await transaction.commit();

      return {
        message: 'Usuário deletado com sucesso',
      };
    } catch (error) {
      await transaction.rollback();
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        {
          message: 'Erro ao deletar usuário',
          error: error instanceof Error ? error.message : String(error),
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Rejeitar usuário (apenas gerentes)
  async rejeitar(id: number, usuarioAuth: any) {
    const transaction = await this.sequelize.transaction();

    try {
      // Verificar se é gerente
      if (usuarioAuth.cargo !== 'gerente') {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Acesso negado: apenas gerentes podem rejeitar usuários' },
          HttpStatus.FORBIDDEN,
        );
      }

      // Buscar usuário
      const usuario = await this.usuarioModel.findByPk(id);
      if (!usuario) {
        await transaction.rollback();
        throw new HttpException(
          {
            message:
              'Usuário não foi encontrado(a). Verifique seu campo: usuário_id e tente novamente.',
          },
          HttpStatus.NOT_FOUND,
        );
      }

      if (usuario.status !== 'pendente') {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Usuário pendente não encontrado' },
          HttpStatus.NOT_FOUND,
        );
      }

      // Rejeitar usuário
      await usuario.update({ status: 'rejeitado' }, { transaction });

      await transaction.commit();

      // Enviar email de rejeição
      this.emailService
        .enviarEmail(
          usuario.email,
          'Conta Rejeitada - Sistema Estoque Raiz',
          `Olá ${usuario.nome},\n\nInfelizmente, sua conta foi rejeitada pelo gerente.\n\nEntre em contato para mais informações.`,
        )
        .catch(console.error);

      return {
        message: 'Usuário rejeitado com sucesso',
      };
    } catch (error) {
      await transaction.rollback();
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        {
          message: 'Erro ao rejeitar usuário',
          error: error instanceof Error ? error.message : String(error),
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Alterar cargo do usuário (apenas gerentes)
  async alterarCargo(
    id: number,
    alterarCargoDto: AlterarCargoDto,
    usuarioAuth: any,
  ) {
    const transaction = await this.sequelize.transaction();

    try {
      // Verificar se é gerente
      if (usuarioAuth.cargo !== 'gerente') {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Acesso negado: apenas gerentes podem alterar cargos' },
          HttpStatus.FORBIDDEN,
        );
      }

      const { cargo } = alterarCargoDto;

      // Validar campos obrigatórios
      const camposObrigatorios = ['cargo'];
      const camposFaltando = this.validacoesService.validarCamposObrigatorios(
        { cargo },
        camposObrigatorios,
      );

      if (camposFaltando.length > 0) {
        await transaction.rollback();
        throw new HttpException(
          {
            message: `Campos obrigatórios faltando: ${camposFaltando.join(', ')}`,
          },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Validar cargo
      if (!['gerente', 'estoquista', 'financeiro'].includes(cargo)) {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Cargo deve ser gerente, estoquista ou financeiro' },
          HttpStatus.BAD_REQUEST,
        );
      }

      // Buscar usuário
      const usuario = await this.usuarioModel.findByPk(id);
      if (!usuario) {
        await transaction.rollback();
        throw new HttpException(
          {
            message:
              'Usuário não foi encontrado(a). Verifique seu campo: usuário_id e tente novamente.',
          },
          HttpStatus.NOT_FOUND,
        );
      }

      if (usuario.status !== 'aprovado') {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Usuário aprovado não encontrado' },
          HttpStatus.NOT_FOUND,
        );
      }

      // Verificar se o gerente está tentando alterar o próprio cargo
      if (usuarioAuth.id === usuario.id && cargo !== 'gerente') {
        await transaction.rollback();
        throw new HttpException(
          { message: 'Não é possível alterar seu próprio cargo para não-gerente' },
          HttpStatus.BAD_REQUEST,
        );
      }

      const cargoAntigo = usuario.cargo;

      // Alterar cargo
      await usuario.update({ cargo }, { transaction });

      await transaction.commit();

      // Enviar email de alteração de cargo
      this.emailService
        .enviarEmail(
          usuario.email,
          'Cargo Alterado - Sistema Estoque Raiz',
          `Olá ${usuario.nome},\n\nSeu cargo foi alterado no sistema!\n\nCargo anterior: ${cargoAntigo}\nNovo cargo: ${cargo}\n\nAs alterações já estão ativas.`,
        )
        .catch(console.error);

      return {
        message: 'Cargo alterado com sucesso',
        usuario: {
          id: usuario.id,
          nome: usuario.nome,
          email: usuario.email,
          cargo: usuario.cargo,
          unidade_id: usuario.unidade_id,
          status: usuario.status,
        },
      };
    } catch (error) {
      await transaction.rollback();
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        {
          message: 'Erro ao alterar cargo do usuário',
          error: error instanceof Error ? error.message : String(error),
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
