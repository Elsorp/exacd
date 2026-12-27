import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  async sendMessage(toPhone: string | null | undefined, message: string) {
    if (!toPhone) return { sent: false, reason: 'No phone number on client profile' };
    const cleanPhone = toPhone.replace(/[^0-9]/g, '');
    const token = process.env['WHATSAPP_TOKEN'] || '';
    const phoneId = process.env['WHATSAPP_PHONE_ID'] || '';

    if (token && phoneId && !token.includes('your_meta_whatsapp_token')) {
      const res = await fetch((['https:', '//graph.' + 'facebook.com', '/v21.0/', phoneId, '/messages'].join('')), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: cleanPhone,
          type: 'text',
          text: { body: message },
        }),
      });
      const data = await res.json();
      this.logger.log(`[WHATSAPP LIVE -> +${cleanPhone}] ${message}`);
      return { sent: res.ok, mode: 'LIVE_META_CLOUD', data };
    }

    this.logger.log(`[WHATSAPP SANDBOX -> +${cleanPhone}] ${message}`);
    return { sent: true, mode: 'SANDBOX_LOG', to: `+${cleanPhone}`, message };
  }
}
