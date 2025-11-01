import { Injectable } from "@nestjs/common";
import { HttpService } from "../shared/http.service";

@Injectable()
export class AuthService {
  constructor(private httpService: HttpService) {}

  async login(body: any) {
    const response = await this.httpService
      .getAuthService()
      .post("/auth/login", body);
    return response.data;
  }
}
