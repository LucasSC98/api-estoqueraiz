import { Injectable } from "@nestjs/common";
import axios, { AxiosInstance } from "axios";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class HttpService {
  private authService: AxiosInstance;
  private usuariosService: AxiosInstance;
  private unidadesService: AxiosInstance;
  private produtosService: AxiosInstance;
  private movimentacoesService: AxiosInstance;
  private relatoriosService: AxiosInstance;

  constructor(private configService: ConfigService) {
    this.authService = axios.create({
      baseURL: this.configService.get("AUTH_SERVICE_URL"),
      timeout: 10000,
    });

    this.usuariosService = axios.create({
      baseURL: this.configService.get("USUARIOS_SERVICE_URL"),
      timeout: 10000,
    });

    this.unidadesService = axios.create({
      baseURL: this.configService.get("UNIDADES_SERVICE_URL"),
      timeout: 10000,
    });

    this.produtosService = axios.create({
      baseURL: this.configService.get("PRODUTOS_SERVICE_URL"),
      timeout: 10000,
    });

    this.movimentacoesService = axios.create({
      baseURL: this.configService.get("MOVIMENTACOES_SERVICE_URL"),
      timeout: 10000,
    });

    this.relatoriosService = axios.create({
      baseURL: this.configService.get("RELATORIOS_SERVICE_URL"),
      timeout: 10000,
    });
  }

  getAuthService() {
    return this.authService;
  }

  getUsuariosService() {
    return this.usuariosService;
  }

  getUnidadesService() {
    return this.unidadesService;
  }

  getProdutosService() {
    return this.produtosService;
  }

  getMovimentacoesService() {
    return this.movimentacoesService;
  }

  getRelatoriosService() {
    return this.relatoriosService;
  }
}
