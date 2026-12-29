import * as crypto from 'node:crypto';
﻿import { Body, Controller, Get, Post } from '@nestjs/common';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { OrdersService, type CreateOrderItemDto } from '../orders/orders.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('pos')
export class PosController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ordersService: OrdersService,
  ) {}

  @Get('clients')
  getClients() {
    return this.prisma.db.orm.public.User.all();
  }

  @Post('clients')
  createWalkInClient(@Body() body: { fullName: string; phone: string; email?: string }) {
    const email = body.email || `walkin.${Date.now()}@ex-acd.local`;
    return this.prisma.db.orm.public.User.create({ id: crypto.randomUUID(), updatedAt: new Date(),
      fullName: body.fullName,
      phone: body.phone,
      email,
      passwordHash: 'walkin_pos_account',
      role: 'CUSTOMER',
      preferredCurrency: 'GHS',
    });
  }

  @Post('checkout')
  async posCheckout(
    @Body()
    body: {
      customerId: string;
      currency: 'GHS' | 'USD';
      gateway: 'MOMO_DIRECT' | 'CARD_POS' | 'CASH_POS';
      depositAmount: number;
      items: CreateOrderItemDto[];
    },
  ) {
    const created = await this.ordersService.createPolymorphicOrder({
      customerId: body.customerId,
      channel: 'SHOWROOM_POS',
      currency: body.currency,
      items: body.items,
    });

    const paid = new BigNumber(String(body.depositAmount));
    const total = new BigNumber(created.order.totalAmount.toString());
    const isDeposit = paid.isLessThan(total);

    await this.prisma.db.orm.public.Order.where({ id: created.order.id }).updateFirst({
      amountPaid: paid,
      status: isDeposit ? 'PENDING_DEPOSIT' : 'CONFIRMED',
    });

    await this.prisma.db.orm.public.Payment.create({ id: crypto.randomUUID(),
      orderId: created.order.id,
      gateway: body.gateway,
      reference: `POS-${Date.now()}`,
      currency: body.currency,
      amount: paid,
      isDeposit,
    });

    return { ...created, amountPaid: paid.toString(), isDeposit };
  }

  @Get('fittings')
  getFittings() {
    return this.prisma.db.orm.public.FittingAppointment.all();
  }

  @Post('fittings')
  createFitting(@Body() body: { clientId: string; scheduledFor: string; location?: string; notes?: string }) {
    return this.prisma.db.orm.public.FittingAppointment.create({ id: crypto.randomUUID(),
      customerId: body.clientId,
      scheduledFor: new Date(body.scheduledFor) as any,
      locationType: body.location || 'OSU_SHOWROOM_ACCRA', status: 'SCHEDULED',
      notes: body.notes || 'Bespoke Tailoring Fitting',
    });
  }

  @Post('auth')
  async clientAuth(@Body() body: { email: string; fullName?: string; phone?: string }) {
    const cleanEmail = body.email.trim().toLowerCase();
    const existing = await this.prisma.db.orm.public.User.where({ email: cleanEmail }).first();
    if (existing) return existing;

    return this.prisma.db.orm.public.User.create({ id: crypto.randomUUID(), updatedAt: new Date(),
      fullName: body.fullName?.trim() || cleanEmail.split('@')[0],
      phone: body.phone?.trim() || `+233${Math.floor(200000000 + Math.random() * 799999999)}`,
      email: cleanEmail,
      passwordHash: 'client_portal_account',
      role: 'CUSTOMER',
      preferredCurrency: 'GHS',
    });
  }
}
