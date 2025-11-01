import { Injectable } from '@nestjs/common';
import { cpf as cpfValidator } from 'cpf-cnpj-validator';
import * as emailValidator from 'email-validator';

@Injectable()
export class ValidacoesService {
  validarCPF(cpf: string): boolean {
    return cpfValidator.isValid(cpf);
  }

  validarEmail(email: string): boolean {
    return emailValidator.validate(email);
  }

  validarSenha(value: string): boolean {
    const senhaFormato = /^(?=.*[A-Z])(?=.*\d).{6,}$/;
    return senhaFormato.test(value);
  }

  validarCamposObrigatorios(
    dados: Record<string, any>,
    camposObrigatorios: string[],
  ): string[] {
    return camposObrigatorios.filter(
      (campo) =>
        dados[campo] === undefined ||
        dados[campo] === null ||
        dados[campo].toString().trim() === '',
    );
  }

  valorPositivo(value: number): boolean {
    return value >= 0;
  }

  valorMaiorQueZero(value: number): boolean {
    return value > 0;
  }
}
