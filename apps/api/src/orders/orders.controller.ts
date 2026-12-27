import { Res } from '@nestjs/common';
import type { Response } from 'express';
import { InvoiceService } from '../notifications/invoice.service.js';
import { Roles } from '../auth/roles.guard.js';
import { Body, Controller, Get, NotFoundException, Param, Patch, Post } from '@nestjs/common';
import { OrdersService, type CreateOrderDto } from './orders.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { WhatsAppService } from '../notifications/whatsapp.service.js';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly prisma: PrismaService,
    private readonly whatsapp: WhatsAppService,
    private readonly invoiceService: InvoiceService,
  ) {}

  @Get()
  getOrders() {
    return this.ordersService.getAllOrders();
  }

  @Get('track/:orderNumber')
  async trackOrder(@Param('orderNumber') orderNumber: string) {
    const all = await this.ordersService.getAllOrders();
    const found = all.find((o) => o.orderNumber.toLowerCase() === orderNumber.trim().toLowerCase());
    if (!found) throw new NotFoundException(`Order ${orderNumber} not found`);
    return found;
  }

  @Post()
  createOrder(@Body() dto: CreateOrderDto) {
    return this.ordersService.createPolymorphicOrder(dto);
  }

  @Roles('SUPER_ADMIN', 'MASTER_TAILOR')
  @Patch('jobs/:id/stage')
  async updateJobStage(@Param('id') id: string, @Body('stage') stage: any) {
    await this.prisma.db.orm.public.ProductionJob.where({ id }).updateFirst({ stage });

    const job = await this.prisma.db.orm.public.ProductionJob.where({ id }).first();
    const item = job ? await this.prisma.db.orm.public.OrderItem.where({ id: job.orderItemId }).first() : null;
    const order = item ? await this.prisma.db.orm.public.Order.where({ id: item.orderId }).first() : null;
    const client = order ? await this.prisma.db.orm.public.User.where({ id: order.customerId }).first() : null;

    if (client && order) {
      await this.whatsapp.sendMessage(
        client.phone,
        `Exotic-Africa Atelier Update: Your commission ${order.orderNumber} (${job?.jobTicketCode}) has moved to stage: ${stage.replace('_', ' ')}.`,
      );
    }

    return { ok: true, id, stage };
  }

  @Get(':orderNumber/invoice.pdf')
  async downloadInvoice(@Param('orderNumber') orderNumber: string, @Res() res: Response) {
    const { order, pdfBuffer } = await this.invoiceService.generateOrderInvoice(orderNumber);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${order.orderNumber}-Invoice.pdf"`);
    res.send(pdfBuffer);
  }

  @Roles('SUPER_ADMIN', 'FINANCE_OFFICER', 'SHOWROOM_STYLIST', 'WHOLESALE_DIRECTOR')
  @Post(':orderNumber/send-receipt')
  sendEmailReceipt(@Param('orderNumber') orderNumber: string) {
    return this.invoiceService.sendEmailReceipt(orderNumber);
  }
}
