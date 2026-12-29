import { Roles } from '../auth/roles.guard.js';
import { BadRequestException, Body, Controller, Headers, HttpCode, NotFoundException, Param, Post, Req } from '@nestjs/common';
import * as crypto from 'node:crypto';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { AcademyService } from '../academy/academy.service.js';
import { OrdersService, type CreateOrderItemDto } from '../orders/orders.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ordersService: OrdersService,
    private readonly academyService: AcademyService,
  ) {}

  @Post('paystack/initialize')
  async initializePaystack(
    @Body()
    body: {
      customerId: string;
      currency: 'GHS' | 'USD';
      depositPct?: number;
      callbackUrl?: string;
      items: CreateOrderItemDto[];
    },
  ) {
    const customer = await this.prisma.db.orm.public.User.where({ id: body.customerId }).first();
    if (!customer) throw new NotFoundException('Customer not found');

    const created = await this.ordersService.createPolymorphicOrder({
      customerId: body.customerId,
      channel: 'B2C_ONLINE',
      currency: body.currency,
      items: body.items,
    });

    const pct = body.depositPct && body.depositPct > 0 && body.depositPct <= 100 ? body.depositPct : 100;
    const total = new BigNumber(created.order.totalAmount.toString());
    const chargeAmount = total.multipliedBy(String(pct)).dividedBy('100');

    await this.prisma.db.orm.public.Order.where({ id: created.order.id }).updateFirst({
      amountPaid: new BigNumber('0'),
      status: 'PENDING_DEPOSIT',
    });

    const reference = `EXACD-PSK-${Date.now()}`;
    const secretKey = process.env['PAYSTACK_SECRET_KEY'] || '';
    const callbackUrl = body.callbackUrl || 'http://localhost:3200';
    const channels = body.currency === 'GHS' ? ['mobile_money', 'card'] : ['card'];

    if (secretKey && !secretKey.includes('your_paystack_secret_key') && !secretKey.includes('REPLACE_WITH_YOUR_KEY')) {
      const response = await fetch(['https://api.', 'paystack.co', '/transaction/initialize'].join(''), {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: customer.email,
          amount: Math.round(Number(chargeAmount.toString()) * 100),
          currency: body.currency,
          reference,
          channels,
          callback_url: `${callbackUrl}?psk_ref=${reference}&orderId=${created.order.id}`,
          metadata: {
            kind: 'ORDER',
            orderId: created.order.id,
            orderNumber: created.order.orderNumber,
            depositPct: pct,
          },
        }),
      });
      const pskData: any = await response.json();
      if (!response.ok || !pskData.status) {
        throw new BadRequestException(pskData.message || 'Paystack initialization failed');
      }
      return {
        mode: 'LIVE_PAYSTACK',
        authorizationUrl: pskData.data.authorization_url,
        reference,
        orderId: created.order.id,
        orderNumber: created.order.orderNumber,
        chargeAmount: chargeAmount.toString(),
      };
    }

    return {
      mode: 'SANDBOX_SIMULATION',
      authorizationUrl: `${callbackUrl}?psk_ref=${reference}&orderId=${created.order.id}&sim_amount=${chargeAmount.toString()}`,
      reference,
      orderId: created.order.id,
      orderNumber: created.order.orderNumber,
      chargeAmount: chargeAmount.toString(),
    };
  }

  @Post('paystack/verify')
  async verifyPaystack(@Body() body: { reference: string; orderId: string; simAmount?: string }) {
    const order = await this.prisma.db.orm.public.Order.where({ id: body.orderId }).first();
    if (!order) throw new NotFoundException('Order not found');

    const secretKey = process.env['PAYSTACK_SECRET_KEY'] || '';
    let verifiedAmount = new BigNumber(body.simAmount || order.totalAmount.toString());
    let gatewayLabel = 'PAYSTACK_MOMO_CARD';

    if (secretKey && !secretKey.includes('your_paystack_secret_key') && !secretKey.includes('REPLACE_WITH_YOUR_KEY')) {
      const res = await fetch(['https://api.', 'paystack.co', '/transaction/verify/', encodeURIComponent(body.reference)].join(''), {
        headers: { Authorization: `Bearer ${secretKey}` },
      });
      const data: any = await res.json();
      if (!res.ok || data.data?.status !== 'success') {
        throw new BadRequestException('Paystack transaction not verified as successful');
      }
      verifiedAmount = new BigNumber(String(data.data.amount)).dividedBy('100');
      gatewayLabel = `PAYSTACK_${String(data.data.channel || 'MOMO').toUpperCase()}`;
    }

    const existingPayment = await this.prisma.db.orm.public.Payment.where({ reference: body.reference }).first();
    if (!existingPayment) {
      const prevPaid = new BigNumber(order.amountPaid.toString());
      const newPaid = prevPaid.plus(verifiedAmount);
      const total = new BigNumber(order.totalAmount.toString());
      const isFullyPaid = newPaid.isGreaterThanOrEqualTo(total);

      await this.prisma.db.orm.public.Payment.create({ id: crypto.randomUUID(),
        orderId: order.id,
        gateway: gatewayLabel,
        reference: body.reference,
        currency: order.currency,
        amount: verifiedAmount,
        isDeposit: !isFullyPaid,
      });

      await this.prisma.db.orm.public.Order.where({ id: order.id }).updateFirst({
        amountPaid: newPaid,
        status: isFullyPaid ? 'CONFIRMED' : 'PENDING_DEPOSIT',
      });
    }

    return this.prisma.db.orm.public.Order.where({ id: order.id }).first();
  }

  @Post('paystack/webhook')
  @HttpCode(200)
  async handlePaystackWebhook(@Headers('x-paystack-signature') signature: string, @Body() event: any, @Req() req: any) {
    const secretKey = process.env['PAYSTACK_SECRET_KEY'] || '';
    if (secretKey && signature) {
      const raw = req.rawBody ? req.rawBody : JSON.stringify(event);
      const hash = crypto.createHmac('sha512', secretKey).update(raw).digest('hex');
      if (hash !== signature) {
        throw new BadRequestException('Invalid Paystack webhook signature');
      }
    }

    if (event?.event === 'charge.success' && event?.data) {
      const ref = String(event.data.reference || '');
      const meta = event.data.metadata || {};
      const amountMajor = Number(event.data.amount || 0) / 100;

      if (meta.enrollmentId) {
        const overview = await this.academyService.getOverview();
        const enr = overview.enrollments.find((e) => e.id === meta.enrollmentId);
        if (enr && enr.amountPaid === 0 && amountMajor > 0) {
          this.academyService.recordTuitionPayment(enr.id, amountMajor);
        }
      } else if (meta.orderId && ref) {
        const existing = await this.prisma.db.orm.public.Payment.where({ reference: ref }).first();
        if (!existing) {
          await this.verifyPaystack({ reference: ref, orderId: String(meta.orderId) });
        }
      }
    }

    return { received: true };
  }

  @Roles('SUPER_ADMIN', 'FINANCE_OFFICER', 'SHOWROOM_STYLIST', 'WHOLESALE_DIRECTOR')
  @Post('orders/:orderId/balance')
  async collectRemainingBalance(
    @Param('orderId') orderId: string,
    @Body() body: { gateway: 'MOMO_DIRECT' | 'CARD_POS' | 'CASH_POS'; amount?: number },
  ) {
    const order = await this.prisma.db.orm.public.Order.where({ id: orderId }).first();
    if (!order) throw new NotFoundException('Order not found');

    const total = new BigNumber(order.totalAmount.toString());
    const alreadyPaid = new BigNumber(order.amountPaid.toString());
    const remaining = total.minus(alreadyPaid);

    if (remaining.isLessThanOrEqualTo(new BigNumber('0'))) {
      throw new BadRequestException('Order balance is already settled');
    }

    const paymentAmount = body.amount ? new BigNumber(String(body.amount)) : remaining;
    const updatedPaid = alreadyPaid.plus(paymentAmount);
    const isFullyPaid = updatedPaid.isGreaterThanOrEqualTo(total);

    await this.prisma.db.orm.public.Payment.create({ id: crypto.randomUUID(),
      orderId: order.id,
      gateway: body.gateway || 'MOMO_DIRECT',
      reference: `BAL-${Date.now()}`,
      currency: order.currency,
      amount: paymentAmount,
      isDeposit: !isFullyPaid,
    });

    await this.prisma.db.orm.public.Order.where({ id: order.id }).updateFirst({
      amountPaid: updatedPaid,
      status: isFullyPaid ? 'CONFIRMED' : 'PENDING_DEPOSIT',
    });

    return {
      ok: true,
      orderNumber: order.orderNumber,
      collected: paymentAmount.toString(),
      amountPaid: updatedPaid.toString(),
      status: isFullyPaid ? 'CONFIRMED' : 'PENDING_DEPOSIT',
    };
  }
}


