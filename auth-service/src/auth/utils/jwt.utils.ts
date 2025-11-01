import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { Usuario } from '../entities/usuario.entity';

@Injectable()
export class JwtUtils {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'uma_senha_boa_e_segura';
  private readonly JWT_EXPIRATION = '2h';

  gerarToken(usuario: Usuario): string {
    return jwt.sign(
      { 
        id: usuario.id, 
        email: usuario.email,
        cargo: usuario.cargo,
        unidade_id: usuario.unidade_id 
      },
      this.JWT_SECRET,
      { expiresIn: this.JWT_EXPIRATION },
    );
  }

  verificarToken(token: string): any {
    return jwt.verify(token, this.JWT_SECRET);
  }
}
