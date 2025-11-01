import * as jwt from "jsonwebtoken";

export interface JwtPayload {
  id: number;
  email: string;
  cargo: string;
  unidade_id?: number;
}

export class JwtUtils {
  static verificarToken(token: string): JwtPayload {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET) as JwtPayload;
      return decoded;
    } catch (error) {
      throw new Error("Token inválido ou expirado");
    }
  }

  static extrairTokenDoHeader(authHeader: string): string {
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new Error("Token não fornecido");
    }
    return authHeader.substring(7);
  }
}
