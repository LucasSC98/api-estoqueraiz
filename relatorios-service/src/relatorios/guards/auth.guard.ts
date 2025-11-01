import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { verificarToken } from "../utils/jwt.utils";

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException("Token não fornecido");
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded = verificarToken(token);

    if (!decoded) {
      throw new UnauthorizedException("Token inválido ou expirado");
    }

    request.usuario = decoded;
    return true;
  }
}
