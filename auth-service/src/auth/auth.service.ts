import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { Usuario } from "./entities/usuario.entity";
import { LoginDto } from "./dto/login.dto";
import { JwtUtils } from "./utils/jwt.utils";

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Usuario)
    private usuarioModel: typeof Usuario,
    private jwtUtils: JwtUtils
  ) {}

  async login(loginDto: LoginDto) {
    const { email, senha } = loginDto;
    if (!email) {
      throw new HttpException(
        { message: "Email é obrigatório" },
        HttpStatus.BAD_REQUEST
      );
    }

    if (!senha) {
      throw new HttpException(
        { message: "Senha é obrigatória" },
        HttpStatus.BAD_REQUEST
      );
    }
    const usuario = await this.buscarUsuarioPorEmail(email);

    if (!usuario) {
      throw new HttpException(
        { message: "Email ou senha incorretos" },
        HttpStatus.NOT_FOUND
      );
    }
    if (usuario.status !== "aprovado") {
      throw new HttpException(
        { message: "Conta aguardando pela aprovação do gerente" },
        HttpStatus.FORBIDDEN
      );
    }
    const credenciaisValidas = await this.validarCredenciais(usuario, senha);

    if (!credenciaisValidas) {
      throw new HttpException(
        { message: "Email ou senha incorretos" },
        HttpStatus.UNAUTHORIZED
      );
    }
    const token = this.jwtUtils.gerarToken(usuario);
    return this.formatarRespostaUsuario(usuario, token);
  }

  private async buscarUsuarioPorEmail(email: string): Promise<Usuario | null> {
    return await this.usuarioModel.findOne({ where: { email } });
  }

  private async validarCredenciais(
    usuario: Usuario | null,
    senha: string
  ): Promise<boolean> {
    if (!usuario) return false;
    return await usuario.verificarSenha(senha);
  }

  private formatarRespostaUsuario(usuario: Usuario, token: string) {
    return {
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        cargo: usuario.cargo,
        unidade_id: usuario.unidade_id,
        status: usuario.status,
      },
    };
  }
}
