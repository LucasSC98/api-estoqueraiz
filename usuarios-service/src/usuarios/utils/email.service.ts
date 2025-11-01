import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  async enviarEmail(
    destinatario: string,
    assunto: string,
    texto: string,
  ): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `${process.env.EMAIL_NOME || 'Sistema Estoque Raiz'} <${process.env.EMAIL_USER}>`,
        to: destinatario,
        subject: assunto,
        text: texto,
      });
    } catch (error) {
      console.error('Erro ao enviar email:', error);
    }
  }
}
