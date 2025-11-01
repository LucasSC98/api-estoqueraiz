import { Controller, Post, Body, HttpException } from "@nestjs/common";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  async login(@Body() body: any) {
    try {
      return await this.authService.login(body);
    } catch (error) {
      throw new HttpException(
        error.response?.data || { message: "Erro ao fazer login" },
        error.response?.status || 500
      );
    }
  }
}
