import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class JwtUtils {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'uma_senha_boa_e_segura';

  verificarToken(token: string): any {
    try {
      return jwt.verify(token, this.JWT_SECRET);
    } catch (error) {
      throw new Error('Token inválido');
    }
  }
}
