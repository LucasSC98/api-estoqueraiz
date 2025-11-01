import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class JwtUtils {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'uma_senha_boa_e_segura';

  verificarToken(token: string): any {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET);
      return decoded;
    } catch (error) {
      return null;
    }
  }
}
