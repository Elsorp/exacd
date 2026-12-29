import * as crypto from 'node:crypto';
﻿import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { PrismaService } from '../prisma/prisma.service.js';

export interface CreateOrderItemDto {
  productId: string;
  variantId?: string;
  serializedUnitId?: string;
  measurementProfileId?: string;
  quantity?: number;
  customSpecs?: Record<string, any>;
}

export interface CreateOrderDto {
  customerId: string;
  channel: 'B2C_ONLINE' | 'SHOWROOM_POS' | 'B2B_WHOLESALE';
  currency: 'GHS' | 'USD' | 'GBP' | 'EUR';
  items: CreateOrderItemDto[];
}

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllOrders() {
    const orders = await this.prisma.db.orm.public.Order.all();
    const items = await this.prisma.db.orm.public.OrderItem.all();
    const jobs = await this.prisma.db.orm.public.ProductionJob.all();

    return orders.map((order) => ({
      ...order,
      items: items
        .filter((i) => i.orderId === order.id)
        .map((i) => ({
          ...i,
          productionJob: jobs.find((j) => j.orderItemId === i.id) ?? null,
        })),
    }));
  }

  async createPolymorphicOrder(dto: CreateOrderDto) {
    const customer = await this.prisma.db.orm.public.User.where({ id: dto.customerId }).first();
    if (!customer) throw new NotFoundException('Customer not found');

    const isWholesale = dto.channel === 'B2B_WHOLESALE';
    let subtotal = new BigNumber('0');
    const resolvedItems: Array<{
      product: any;
      itemDto: CreateOrderItemDto;
      qty: number;
      unitPrice: BigNumber;
    }> = [];

    // 1. Validate MOQ, stock/materials & calculate channel-aware unit prices
    const qtyByProduct = new Map<string, number>();
    const productCache = new Map<string, any>();

    for (const itemDto of dto.items) {
      let product = productCache.get(itemDto.productId);
      if (!product) {
        product = await this.prisma.db.orm.public.Product.where({ id: itemDto.productId }).first();
        if (!product) throw new NotFoundException(`Product ${itemDto.productId} not found`);
        productCache.set(itemDto.productId, product);
      }

      const qty = itemDto.quantity ?? 1;
      qtyByProduct.set(product.id, (qtyByProduct.get(product.id) ?? 0) + qty);

      let unitPrice: BigNumber;
      if (isWholesale) {
        const wUsd = product.wholesalePriceUSD
          ? new BigNumber(product.wholesalePriceUSD.toString())
          : new BigNumber(product.basePriceUSD.toString()).multipliedBy('0.60');
        unitPrice =
          dto.currency === 'GHS'
            ? wUsd.multipliedBy(new BigNumber(product.basePriceGHS.toString())).dividedBy(new BigNumber(product.basePriceUSD.toString()))
            : wUsd;
      } else {
        unitPrice =
          dto.currency === 'GHS'
            ? new BigNumber(product.basePriceGHS.toString())
            : new BigNumber(product.basePriceUSD.toString());
      }

      if (product.archetype === 'RTW_BATCH' || product.archetype === 'ACCESSORY_FOOTWEAR') {
        if (!itemDto.variantId) throw new BadRequestException(`variantId required for ${product.title}`);
        const variant = await this.prisma.db.orm.public.ProductVariant.where({ id: itemDto.variantId }).first();
        if (!variant || variant.stockOnHand < qty) {
          throw new BadRequestException(`Insufficient stock for SKU ${variant?.sku ?? itemDto.variantId}`);
        }
      } else if (product.archetype === 'LUXURY_SERIALIZED') {
        if (!itemDto.serializedUnitId) throw new BadRequestException(`serializedUnitId required for ${product.title}`);
        const unit = await this.prisma.db.orm.public.SerializedUnit.where({ id: itemDto.serializedUnitId }).first();
        if (!unit || unit.isSold) {
          throw new BadRequestException(`Serialized piece ${unit?.serialNumber ?? itemDto.serializedUnitId} is unavailable`);
        }
      } else if (product.archetype === 'BESPOKE_MTO') {
        const bomList = await this.prisma.db.orm.public.BillOfMaterial.where({ productId: product.id }).all();
        for (const bom of bomList) {
          const mat = await this.prisma.db.orm.public.RawMaterial.where({ id: bom.rawMaterialId }).first();
          const needed = new BigNumber(bom.quantityRequired.toString()).multipliedBy(qty);
          if (!mat || new BigNumber(mat.quantityOnHand.toString()).isLessThan(needed)) {
            throw new BadRequestException(`Insufficient raw material (${mat?.name}) for bespoke commission`);
          }
        }
      }

      subtotal = subtotal.plus(unitPrice.multipliedBy(qty));
      resolvedItems.push({ product, itemDto, qty, unitPrice });
    }

    // Enforce Minimum Order Quantity (MOQ) across variants for B2B Wholesale
    if (isWholesale) {
      for (const [prodId, totalProdQty] of qtyByProduct.entries()) {
        const prod = productCache.get(prodId);
        const moq = Number(prod?.moqWholesale || 1);
        if (totalProdQty < moq) {
          throw new BadRequestException(
            `Wholesale MOQ for "${prod.title}" is ${moq} units (you selected ${totalProdQty}).`,
          );
        }
      }
    }

    // 2. Create Order Header (B2B Wholesale starts as PENDING_DEPOSIT with 0 paid until 50% deposit settles)
    const orderNumber = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const order = await this.prisma.db.orm.public.Order.create({ id: crypto.randomUUID(), updatedAt: new Date(),
      orderNumber,
      channel: dto.channel,
      status: isWholesale ? 'PENDING_DEPOSIT' : 'CONFIRMED',
      currency: dto.currency,
      customerId: customer.id,
      subtotal,
      shippingFee: new BigNumber('0'),
      totalAmount: subtotal,
      amountPaid: isWholesale ? new BigNumber('0') : subtotal,
    });

    // 3. Create OrderItems & Execute Polymorphic Fulfillment Rules
    const results = [];
    for (const { product, itemDto, qty, unitPrice } of resolvedItems) {
      const orderItem = await this.prisma.db.orm.public.OrderItem.create({ id: crypto.randomUUID(),
        orderId: order.id,
        archetype: product.archetype,
        variantId: itemDto.variantId ?? null,
        serializedUnitId: itemDto.serializedUnitId ?? null,
        measurementProfileId: itemDto.measurementProfileId ?? null,
        quantity: qty,
        unitPrice,
        customSpecs: itemDto.customSpecs ?? {},
      });

      if (product.archetype === 'RTW_BATCH' || product.archetype === 'ACCESSORY_FOOTWEAR') {
        const variant = await this.prisma.db.orm.public.ProductVariant.where({ id: itemDto.variantId! }).first();
        await this.prisma.db.orm.public.ProductVariant.where({ id: variant!.id }).updateFirst({
          stockOnHand: variant!.stockOnHand - qty,
        });
      } else if (product.archetype === 'LUXURY_SERIALIZED') {
        await this.prisma.db.orm.public.SerializedUnit.where({ id: itemDto.serializedUnitId! }).updateFirst({
          isSold: true,
        });
        await this.prisma.db.orm.public.DigitalCertificate.create({ id: crypto.randomUUID(),
          serializedUnitId: itemDto.serializedUnitId!,
          ownerId: customer.id,
          provenanceNotes: 'Handcrafted in Accra by Exotic-Africa Clothing Design (Ex-ACD)',
          careInstructions: 'Specialist luxury dry clean only. Store in Ex-ACD breathable garment bag.',
        });
      } else if (product.archetype === 'BESPOKE_MTO') {
        const bomList = await this.prisma.db.orm.public.BillOfMaterial.where({ productId: product.id }).all();
        for (const bom of bomList) {
          const mat = await this.prisma.db.orm.public.RawMaterial.where({ id: bom.rawMaterialId }).first();
          const needed = new BigNumber(bom.quantityRequired.toString()).multipliedBy(qty);
          const remaining = new BigNumber(mat!.quantityOnHand.toString()).minus(needed);
          await this.prisma.db.orm.public.RawMaterial.where({ id: mat!.id }).updateFirst({
            quantityOnHand: remaining,
          });
        }
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14);
        await this.prisma.db.orm.public.ProductionJob.create({ id: crypto.randomUUID(), updatedAt: new Date(),
          jobTicketCode: `JOB-${Math.floor(10000 + Math.random() * 90000)}`,
          orderItemId: orderItem.id,
          stage: 'PATTERN_DRAFTING',
          dueDate,
          tailorNotes: 'Auto-generated from Bespoke MTO order',
        });
      }

      results.push(orderItem);
    }

    return { order, items: results };
  }
}
