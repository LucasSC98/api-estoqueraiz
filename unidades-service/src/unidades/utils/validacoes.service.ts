import { Injectable } from '@nestjs/common';

@Injectable()
export class ValidacoesService {
  validarCamposObrigatorios(dados: any, campos: string[]): string[] {
    const camposFaltando = [];
    campos.forEach((campo) => {
      if (!dados[campo] || dados[campo].toString().trim() === '') {
        camposFaltando.push(campo);
      }
    });
    return camposFaltando;
  }

  valorPositivo(value: number): boolean {
    return value > 0;
  }

  valorMaiorQueZero(value: number): boolean {
    return value > 0;
  }

  validarString(value: string): boolean {
    return value && value.trim().length > 0;
  }

  validarEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
