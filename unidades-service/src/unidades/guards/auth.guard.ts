import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtUtils } from '../utils/jwt.utils';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtUtils: JwtUtils) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Token não fornecido');
    }

    const token = authHeader.replace('Bearer ', '');
    const usuario = this.jwtUtils.verificarToken(token);

    if (!usuario) {
      throw new UnauthorizedException('Token inválido');
    }

    request.usuario = usuario;
    return true;
  }
}
