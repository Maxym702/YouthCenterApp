import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(private readonly configService: ConfigService) {
    this.from = this.configService.get<string>('SMTP_FROM', 'Молодіжний центр <no-reply@youthcenter.local>');
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST', 'localhost'),
      port: this.configService.get<number>('SMTP_PORT', 587),
      secure: this.configService.get<string>('SMTP_SECURE', 'false') === 'true',
      auth: this.configService.get('SMTP_USER')
        ? {
            user: this.configService.get<string>('SMTP_USER'),
            pass: this.configService.get<string>('SMTP_PASSWORD'),
          }
        : undefined,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 5000,
    });
  }

  /**
   * Fire-and-forget: email delivery must never block the HTTP response
   * (API responses are required to stay under 2s regardless of SMTP availability).
   */
  send(to: string, subject: string, html: string): Promise<void> {
    return this.transporter
      .sendMail({ from: this.from, to, subject, html })
      .then(() => undefined)
      .catch((error: Error) => {
        this.logger.error(`Не вдалося надіслати лист до ${to}: ${error.message}`);
      });
  }

  async sendTemporaryPassword(to: string, temporaryPassword: string): Promise<void> {
    await this.send(
      to,
      'Ваш обліковий запис у молодіжному центрі',
      `<p>Вітаємо!</p>
       <p>Для вас створено обліковий запис у системі управління молодіжним центром.</p>
       <p>Тимчасовий пароль: <strong>${temporaryPassword}</strong></p>
       <p>Рекомендуємо змінити пароль одразу після першого входу.</p>`,
    );
  }

  async sendEventRegistrationConfirmation(
    to: string,
    eventTitle: string,
    status: 'confirmed' | 'waitlist',
  ): Promise<void> {
    const statusText = status === 'confirmed' ? 'підтверджено' : 'додано до списку очікування';
    await this.send(
      to,
      `Реєстрація на захід "${eventTitle}"`,
      `<p>Вашу реєстрацію на захід "<strong>${eventTitle}</strong>" ${statusText}.</p>`,
    );
  }

  async sendEventReminder(to: string, eventTitle: string, startDate: Date): Promise<void> {
    await this.send(
      to,
      `Нагадування: "${eventTitle}" вже завтра`,
      `<p>Нагадуємо, що захід "<strong>${eventTitle}</strong>" відбудеться ${startDate.toLocaleString('uk-UA')}.</p>`,
    );
  }

  async sendMembershipExpiryWarning(to: string, daysLeft: number, expiresAt: Date): Promise<void> {
    await this.send(
      to,
      `Членство закінчується через ${daysLeft} дн.`,
      `<p>Ваше членство закінчується ${expiresAt.toLocaleDateString('uk-UA')} (через ${daysLeft} дн.).</p>
       <p>Будь ласка, зверніться до адміністрації для продовження членства.</p>`,
    );
  }
}
