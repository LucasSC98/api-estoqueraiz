import * as jwt from "jsonwebtoken";

export interface JwtPayload {
  id: number;
  email: string;
  cargo: string;
  unidade_id: number;
}

export function verificarToken(token: string): JwtPayload | null {
  try {
    const secret = process.env.JWT_SECRET || "sua_chave_secreta_aqui";
    const decoded = jwt.verify(token, secret) as JwtPayload;
    return decoded;
  } catch (error) {
    return null;
  }
}
