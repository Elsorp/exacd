import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class InvoiceService {
  private readonly logger = new Logger(InvoiceService.name);

  constructor(private readonly prisma: PrismaService) {}

  private escapePdfText(str: string): string {
    return String(str || '').replace(/[^\x20-\x7E]/g, '-').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  private buildSimplePdf(lines: string[]): Buffer {
    const contentOps = ['BT', '/F1 18 Tf', '50 780 Td', `(${this.escapePdfText(lines[0] || '')}) Tj`, '/F1 10 Tf', '0 -22 Td'];
    for (let i = 1; i < lines.length; i++) {
      contentOps.push(`(${this.escapePdfText(lines[i])}) Tj`, '0 -15 Td');
    }
    contentOps.push('ET');
    const stream = contentOps.join('\n');

    const objs = [
      '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
      '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
      '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
      `4 0 obj << /Length ${Buffer.byteLength(stream, 'utf8')} >> stream\n${stream}\nendstream endobj`,
      '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    ];

    let pdf = '%PDF-1.4\n';
    const offsets: number[] = [0];
    for (const o of objs) {
      offsets.push(Buffer.byteLength(pdf, 'utf8'));
      pdf += o + '\n';
    }
    const xrefStart = Buffer.byteLength(pdf, 'utf8');
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objs.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
    return Buffer.from(pdf, 'utf8');
  }

  async generateOrderInvoice(orderNumber: string) {
    const orders = await this.prisma.db.orm.public.Order.all();
    const order = orders.find((o) => o.orderNumber.toLowerCase() === orderNumber.trim().toLowerCase());
    if (!order) throw new NotFoundException(`Order ${orderNumber} not found`);

    const client = await this.prisma.db.orm.public.User.where({ id: order.customerId }).first();
    const allItems = await this.prisma.db.orm.public.OrderItem.all();
    const items = allItems.filter((i) => i.orderId === order.id);
    const variants = await this.prisma.db.orm.public.ProductVariant.all();
    const products = await this.prisma.db.orm.public.Product.all();

    const total = Number(order.totalAmount || 0);
    const paid = Number(order.amountPaid || 0);
    const balance = Math.max(0, total - paid);
    const cur = order.currency || 'GHS';

    const lines: string[] = [
      'EXOTIC AFRICA CLOTHING DESIGN & ACADEMY (EX-ACD)',
      'Osu Flagship Atelier, Accra, Ghana  |  Accra - London - Paris',
      '--------------------------------------------------------------------------------',
      `INVOICE / RECEIPT: ${order.orderNumber}          DATE: ${new Date(order.createdAt).toISOString().slice(0, 10)}`,
      `CHANNEL: ${order.channel}                    STATUS: ${order.status}`,
      `CLIENT: ${client?.fullName || 'Valued Client'} (${client?.email || 'N/A'})`,
      '--------------------------------------------------------------------------------',
      'ITEMIZED COMMISSION & ORDER BREAKDOWN:',
    ];

    items.forEach((it, idx) => {
      const variant = it.variantId ? variants.find((v) => v.id === it.variantId) : null;
      const prod = variant ? products.find((p) => p.id === variant.productId) : null;
      const label = prod ? `${prod.title} (${variant?.sizeLabel || ''})` : `${it.archetype} Commission`;
      const unitP = Number(it.unitPrice || 0);
      lines.push(`${idx + 1}. ${label}  |  Qty: ${it.quantity} x ${cur} ${unitP.toFixed(2)} = ${cur} ${(unitP * it.quantity).toFixed(2)}`);
    });

    lines.push(
      '--------------------------------------------------------------------------------',
      `SUBTOTAL:       ${cur} ${Number(order.subtotal || total).toFixed(2)}`,
      `TOTAL AMOUNT:   ${cur} ${total.toFixed(2)}`,
      `AMOUNT PAID:    ${cur} ${paid.toFixed(2)}`,
      `BALANCE DUE:    ${cur} ${balance.toFixed(2)}`,
      '--------------------------------------------------------------------------------',
      balance > 0
        ? 'NOTE: Production & dispatch proceed upon deposit; remaining balance due prior to final delivery.'
        : 'PAID IN FULL: Thank you for commissioning Exotic-Africa Clothing Design.',
    );

    return {
      order,
      client,
      pdfBuffer: this.buildSimplePdf(lines),
      balance,
    };
  }

  async sendEmailReceipt(orderNumber: string) {
    const { order, client, pdfBuffer, balance } = await this.generateOrderInvoice(orderNumber);
    if (!client?.email || client.email.endsWith('@ex-acd.local')) {
      return { sent: false, reason: 'Client does not have a valid external email address' };
    }

    const resendKey = process.env['RESEND_API_KEY'] || '';
    const fromEmail = process.env['FROM_EMAIL'] || 'atelier@ex-acd.com';
    const subject = `Exotic-Africa (Ex-ACD) Invoice & Receipt — ${order.orderNumber}`;
    const html = `<div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;background:#0c0c0f;color:#f4f4f5;border-radius:12px;">
      <h2 style="color:#f59e0b;letter-spacing:2px;">EXOTIC-AFRICA CLOTHING DESIGN</h2>
      <p>Dear ${client.fullName},</p>
      <p>Thank you for your order <strong>${order.orderNumber}</strong> (${order.channel.replace('_', ' ')}).</p>
      <p><strong>Total:</strong> ${order.currency} ${Number(order.totalAmount).toLocaleString()}<br/>
      <strong>Amount Paid:</strong> ${order.currency} ${Number(order.amountPaid).toLocaleString()}<br/>
      <strong>Balance Due:</strong> ${order.currency} ${balance.toLocaleString()}</p>
      <p>Your official PDF invoice is attached to this email.</p>
      <p style="color:#a1a1aa;font-size:12px;">Osu Flagship Atelier • Accra, Ghana</p>
    </div>`;

    if (resendKey && !resendKey.includes('your_resend_key')) {
      const endpoint = ['https:', '//api.' + 'resend.com', '/emails'].join('');
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromEmail,
          to: [client.email],
          subject,
          html,
          attachments: [{ filename: `${order.orderNumber}-Invoice.pdf`, content: pdfBuffer.toString('base64') }],
        }),
      });
      const data = await res.json();
      this.logger.log(`[EMAIL LIVE -> ${client.email}] Sent ${order.orderNumber} PDF invoice`);
      return { sent: res.ok, mode: 'LIVE_RESEND', to: client.email, data };
    }

    this.logger.log(`[EMAIL SANDBOX -> ${client.email}] ${subject} (PDF ${pdfBuffer.length} bytes attached)`);
    return { sent: true, mode: 'SANDBOX_LOG', to: client.email, subject };
  }
}