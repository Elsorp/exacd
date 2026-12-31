import * as crypto from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class OperationsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll() {
    const [
      qualityChecks, shipments, staffProfiles, campaigns, looms,
      investors, vendors, materialLots, studioResources, visitorMetric,
    ] = await Promise.all([
      this.prisma.db.orm.public.QualityCheck.all(),
      this.prisma.db.orm.public.Shipment.all(),
      this.prisma.db.orm.public.StaffProfile.all(),
      this.prisma.db.orm.public.MarketingCampaign.all(),
      this.prisma.db.orm.public.LoomBatch.all(),
      this.prisma.db.orm.public.InvestorInquiry.all(),
      this.prisma.db.orm.public.VendorListing.all(),
      this.prisma.db.orm.public.MaterialLot.all(),
      this.prisma.db.orm.public.StudioResource.all(),
      this.prisma.db.orm.public.SystemMetric.where({ key: 'STOREFRONT_VISITOR_COUNT' }).first(),
    ]);

    const qa: Record<string, { passed: boolean; note: string; updatedAt: Date }> = {};
    for (const q of qualityChecks) {
      qa[q.productionJobId] = { passed: q.passed, note: q.note, updatedAt: q.updatedAt };
    }

    const logistics: Record<string, { carrier: string; waybill: string; dispatched: boolean; updatedAt: Date }> = {};
    for (const s of shipments) {
      logistics[s.orderId] = { carrier: s.carrier, waybill: s.waybill, dispatched: s.dispatched, updatedAt: s.updatedAt };
    }

    return {
      qa,
      logistics,
      concierge: [],
      hr: staffProfiles.map((s) => ({
        id: s.staffCode,
        dbId: s.id,
        name: s.fullName,
        department: s.department,
        email: s.email,
        shift: s.shift,
        salaryGHS: Number(s.salaryGHS),
        status: s.status as 'ON_DUTY' | 'ON_LEAVE',
      })),
      marketing: campaigns,
      visitorCount: visitorMetric?.intValue ?? 14280,
      looms,
      materialLots: materialLots.map((m) => ({
        ...m,
        initialQuantity: Number(m.initialQuantity),
        quantityRemaining: Number(m.quantityRemaining),
        shrinkagePct: Number(m.shrinkagePct),
      })),
      studioResources,
      investors,
      vendors: vendors.map((v) => ({
        ...v,
        priceGHS: Number(v.priceGHS),
        priceUSD: Number(v.priceUSD),
      })),
    };
  }

  async saveQa(jobId: string, passed: boolean, note: string) {
    const existing = await this.prisma.db.orm.public.QualityCheck.where({ productionJobId: jobId }).first();
    if (existing) {
      await this.prisma.db.orm.public.QualityCheck.where({ id: existing.id }).updateFirst({ passed, note: note || '' });
    } else {
      await this.prisma.db.orm.public.QualityCheck.create({ id: crypto.randomUUID(), updatedAt: new Date(), productionJobId: jobId, passed, note: note || '' });
    }
    return { passed, note: note || '', updatedAt: new Date().toISOString() };
  }

  async saveLogistics(orderId: string, carrier: string, waybill: string, dispatched: boolean) {
    const existing = await this.prisma.db.orm.public.Shipment.where({ orderId }).first();
    if (existing) {
      await this.prisma.db.orm.public.Shipment.where({ id: existing.id }).updateFirst({ carrier, waybill, dispatched });
    } else {
      await this.prisma.db.orm.public.Shipment.create({ id: crypto.randomUUID(), updatedAt: new Date(), orderId, carrier, waybill, dispatched });
    }
    return { carrier, waybill, dispatched, updatedAt: new Date().toISOString() };
  }

  async addConcierge(dto: { customerId: string; customerName: string; phone: string; notes: string }) {
    return {
      id: `FIT-${Date.now()}`,
      customerId: dto.customerId || '',
      customerName: dto.customerName || 'VIP Client',
      phone: dto.phone || '',
      notes: dto.notes,
      scheduledAt: new Date().toISOString(),
      status: 'CONFIRMED',
    };
  }

  async toggleHrStatus(staffId: string) {
    const staff =
      (await this.prisma.db.orm.public.StaffProfile.where({ staffCode: staffId }).first()) ??
      (await this.prisma.db.orm.public.StaffProfile.where({ id: staffId }).first());
    if (!staff) return null;
    const nextStatus = staff.status === 'ON_DUTY' ? 'ON_LEAVE' : 'ON_DUTY';
    await this.prisma.db.orm.public.StaffProfile.where({ id: staff.id }).updateFirst({ status: nextStatus });
    return {
      id: staff.staffCode,
      dbId: staff.id,
      name: staff.fullName,
      department: staff.department,
      email: staff.email,
      shift: staff.shift,
      salaryGHS: Number(staff.salaryGHS),
      status: nextStatus,
    };
  }

  async addCampaign(dto: { title: string; city: string; date: string }) {
    return this.prisma.db.orm.public.MarketingCampaign.create({ id: crypto.randomUUID(),
      title: dto.title,
      city: dto.city || 'Accra',
      date: dto.date || '2027-03-15',
      rsvps: 1,
      status: 'LIVE',
    });
  }

  async rsvpCampaign(id: string) {
    const cmp = await this.prisma.db.orm.public.MarketingCampaign.where({ id }).first();
    if (!cmp) return null;
    const nextRsvps = cmp.rsvps + 1;
    await this.prisma.db.orm.public.MarketingCampaign.where({ id: cmp.id }).updateFirst({ rsvps: nextRsvps });
    return { ...cmp, rsvps: nextRsvps };
  }

  async addInvestor(dto: any) {
    return this.prisma.db.orm.public.InvestorInquiry.create({ id: crypto.randomUUID(),
      fullName: dto.fullName,
      organization: dto.organization || 'Private Angel Investor',
      email: dto.email,
      phone: dto.phone || '',
      tier: dto.tier || 'Equity & Atelier Expansion',
      amountRange: dto.amountRange || '$25,000 - $100,000',
      notes: dto.notes || '',
    });
  }

  async addVendorListing(dto: any) {
    const created = await this.prisma.db.orm.public.VendorListing.create({ id: crypto.randomUUID(),
      shopName: dto.shopName,
      ownerName: dto.ownerName,
      location: dto.location || 'Accra, Ghana',
      phone: dto.phone || '',
      category: dto.category || 'Artisan Craft & Textiles',
      productTitle: dto.productTitle,
      priceGHS: new BigNumber(String(dto.priceGHS || 500)),
      priceUSD: new BigNumber(String(dto.priceUSD || 38)),
      description: dto.description || '',
      approved: true,
    });
    return { ...created, priceGHS: Number(created.priceGHS), priceUSD: Number(created.priceUSD) };
  }

  async addLoomBatch(dto: any) {
    return this.prisma.db.orm.public.LoomBatch.create({ id: crypto.randomUUID(),
      batchCode: `BNW-2027-${Math.floor(100 + Math.random() * 899)}`,
      weavePattern: dto.weavePattern,
      originTown: dto.originTown || 'Bonwire, Ashanti',
      masterWeaver: dto.masterWeaver || 'Master Weaver',
      stripsCompleted: 0,
      stripsTarget: Number(dto.stripsTarget || 24),
      dyeType: dto.dyeType || 'Natural Silk & Indigo',
      status: 'WEAVING',
      rawMaterialId: dto.rawMaterialId ?? null,
    });
  }

  async advanceLoomBatch(id: string) {
    const loom =
      (await this.prisma.db.orm.public.LoomBatch.where({ id }).first()) ??
      (await this.prisma.db.orm.public.LoomBatch.where({ batchCode: id }).first());
    if (!loom) return null;
    const nextStrips = Math.min(loom.stripsTarget, loom.stripsCompleted + 6);
    const nextStatus = nextStrips >= loom.stripsTarget ? 'READY_FOR_ATELIER' : loom.status;
    await this.prisma.db.orm.public.LoomBatch.where({ id: loom.id }).updateFirst({
      stripsCompleted: nextStrips,
      status: nextStatus,
    });
    return { ...loom, stripsCompleted: nextStrips, status: nextStatus };
  }

  async toggleVendorApproval(id: string) {
    const vendor = await this.prisma.db.orm.public.VendorListing.where({ id }).first();
    if (!vendor) return null;
    const nextApproved = !vendor.approved;
    await this.prisma.db.orm.public.VendorListing.where({ id: vendor.id }).updateFirst({ approved: nextApproved });
    return { ...vendor, approved: nextApproved, priceGHS: Number(vendor.priceGHS), priceUSD: Number(vendor.priceUSD) };
  }

  async recordVisit(increment = true) {
    const existing = await this.prisma.db.orm.public.SystemMetric.where({ key: 'STOREFRONT_VISITOR_COUNT' }).first();
    const current = existing?.intValue ?? 14280;
    const nextCount = increment ? current + 1 : current;
    if (increment) {
      if (existing) {
        await this.prisma.db.orm.public.SystemMetric.where({ key: 'STOREFRONT_VISITOR_COUNT' }).updateFirst({ intValue: nextCount });
      } else {
        await this.prisma.db.orm.public.SystemMetric.create({ updatedAt: new Date(), key: 'STOREFRONT_VISITOR_COUNT', intValue: nextCount });
      }
    }
    return { count: nextCount };
  }

  async addMaterialLot(dto: { rawMaterialId: string; lotNumber: string; rollCode?: string; initialQuantity: number; shrinkagePct?: number; supplierName?: string }) {
    const qty = Number(dto.initialQuantity || 0);
    const mat = await this.prisma.db.orm.public.RawMaterial.where({ id: dto.rawMaterialId }).first();
    if (mat && qty > 0) {
      await this.prisma.db.orm.public.RawMaterial.where({ id: mat.id }).updateFirst({
        quantityOnHand: new BigNumber((Number(mat.quantityOnHand) + qty).toFixed(2)),
      });
    }
    const created = await this.prisma.db.orm.public.MaterialLot.create({
      id: crypto.randomUUID(),
      rawMaterialId: dto.rawMaterialId,
      lotNumber: dto.lotNumber || `LOT-GH-${Math.floor(1000 + Math.random() * 9000)}`,
      rollCode: dto.rollCode || `ROLL-2027-${Math.floor(100 + Math.random() * 899)}`,
      initialQuantity: new BigNumber(qty.toFixed(2)),
      quantityRemaining: new BigNumber(qty.toFixed(2)),
      shrinkagePct: new BigNumber(Number(dto.shrinkagePct || 0).toFixed(2)),
      supplierName: dto.supplierName ?? null,
    });
    return { ...created, initialQuantity: Number(created.initialQuantity), quantityRemaining: Number(created.quantityRemaining), shrinkagePct: Number(created.shrinkagePct) };
  }

  async recordJobLabor(jobId: string, dto: { laborPayoutGHS: number; isLaborPaid?: boolean; materialWastageQty?: number }) {
    await this.prisma.db.orm.public.ProductionJob.where({ id: jobId }).updateFirst({
      laborPayoutGHS: new BigNumber(Number(dto.laborPayoutGHS || 0).toFixed(2)),
      isLaborPaid: Boolean(dto.isLaborPaid),
      materialWastageQty: new BigNumber(Number(dto.materialWastageQty || 0).toFixed(2)),
      updatedAt: new Date(),
    });
    return { jobId, ...dto, updatedAt: new Date().toISOString() };
  }

  async getFinanceSummary() {
    const [payments, orders, enrollments, rateMetric] = await Promise.all([
      this.prisma.db.orm.public.Payment.all(),
      this.prisma.db.orm.public.Order.all(),
      this.prisma.db.orm.public.AcademyEnrollment.all(),
      this.prisma.db.orm.public.SystemMetric.where({ key: 'USD_TO_GHS_RATE_CENTS' }).first(),
    ]);
    const usdToGhs = (rateMetric?.intValue && rateMetric.intValue > 0 ? rateMetric.intValue : 1520) / 100;
    const toGhs = (amt: any, cur: string, fx?: any) => {
      const n = Number(amt || 0);
      if (cur === 'GHS') return n;
      const stored = Number(fx || 0);
      return n * (stored > 1 ? stored : usdToGhs);
    };
    let ordersSettledGHS = 0, academySettledGHS = 0;
    const byCurrency: Record<string, number> = { GHS: 0, USD: 0, GBP: 0, EUR: 0 };
    for (const p of payments) {
      const ghs = toGhs(p.amount, p.currency, p.exchangeRateToGHS);
      byCurrency[p.currency] = (byCurrency[p.currency] || 0) + Number(p.amount || 0);
      if (p.enrollmentId) academySettledGHS += ghs; else ordersSettledGHS += ghs;
    }
    const ordersReceivableGHS = orders.reduce((s, o) => s + Math.max(0, toGhs(Number(o.totalAmount) - Number(o.amountPaid), o.currency)), 0);
    const academyReceivableGHS = enrollments.reduce((s, e) => s + Math.max(0, toGhs(Number(e.tuitionTotal) - Number(e.amountPaid), e.currency)), 0);
    return {
      usdToGhsRate: usdToGhs,
      totalSettledGHS: Math.round((ordersSettledGHS + academySettledGHS) * 100) / 100,
      ordersSettledGHS: Math.round(ordersSettledGHS * 100) / 100,
      academySettledGHS: Math.round(academySettledGHS * 100) / 100,
      ordersReceivableGHS: Math.round(ordersReceivableGHS * 100) / 100,
      academyReceivableGHS: Math.round(academyReceivableGHS * 100) / 100,
      byCurrency,
      recentPayments: payments.slice(-10).reverse().map((p) => ({
        id: p.id, reference: p.reference, gateway: p.gateway, currency: p.currency,
        amount: Number(p.amount), ghsEquivalent: Math.round(toGhs(p.amount, p.currency, p.exchangeRateToGHS) * 100) / 100,
        stream: p.enrollmentId ? 'ACADEMY' : 'FASHION_HOUSE', paidAt: p.paidAt,
      })),
    };
  }

  async assignStaffDesk(staffId: string, dto: { department?: string; shift?: string }) {
    const staff =
      (await this.prisma.db.orm.public.StaffProfile.where({ staffCode: staffId }).first()) ??
      (await this.prisma.db.orm.public.StaffProfile.where({ id: staffId }).first());
    if (!staff) return null;
    const department = dto.department || staff.department;
    const shift = dto.shift || staff.shift;
    await this.prisma.db.orm.public.StaffProfile.where({ id: staff.id }).updateFirst({ department, shift });
    return {
      id: staff.staffCode,
      dbId: staff.id,
      name: staff.fullName,
      department,
      email: staff.email,
      shift,
      salaryGHS: Number(staff.salaryGHS),
      status: staff.status,
    };
  }

  async addStudioResource(dto: { code?: string; name: string; resourceType?: string; locationRoom?: string }) {
    return this.prisma.db.orm.public.StudioResource.create({
      id: crypto.randomUUID(),
      code: dto.code || 'EQP-' + Math.floor(100 + Math.random() * 899),
      name: dto.name,
      resourceType: dto.resourceType || 'WORKSTATION',
      locationRoom: dto.locationRoom || 'Osu Flagship Studio',
      status: 'AVAILABLE',
    });
  }

  async toggleStudioResource(id: string) {
    const res =
      (await this.prisma.db.orm.public.StudioResource.where({ id }).first()) ??
      (await this.prisma.db.orm.public.StudioResource.where({ code: id }).first());
    if (!res) return null;
    const order = ['AVAILABLE', 'IN_USE', 'MAINTENANCE'];
    const nextStatus = order[(order.indexOf(res.status) + 1) % order.length];
    await this.prisma.db.orm.public.StudioResource.where({ id: res.id }).updateFirst({ status: nextStatus });
    return { ...res, status: nextStatus };
  }

  private async ensureGalleryTable() {
    const client = (this.prisma.db as any).$client || (this.prisma as any).pool;
    if (client && typeof client.query === 'function') {
      await client.query(`
        CREATE TABLE IF NOT EXISTS studio_gallery (
          id TEXT PRIMARY KEY,
          sku TEXT,
          tool TEXT,
          prompt TEXT,
          input_url TEXT,
          output_url TEXT NOT NULL,
          qa JSONB,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `);
    }
    return client;
  }

  async getStudioGallery() {
    try {
      const client = await this.ensureGalleryTable();
      if (client && typeof client.query === 'function') {
        const res = await client.query('SELECT id, sku, tool, prompt, input_url AS "inputUrl", output_url AS "outputUrl", qa, created_at AS "createdAt" FROM studio_gallery ORDER BY created_at DESC LIMIT 200');
        return { assets: res.rows || [] };
      }
    } catch {}
    return { assets: [] };
  }

  async saveStudioGallery(item: any) {
    const entry = {
      id: 'asset-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      sku: item.sku || 'EXACD-CUSTOM',
      tool: item.tool || 'STUDIO',
      prompt: item.prompt || '',
      inputUrl: item.inputUrl || '',
      outputUrl: item.outputUrl || '',
      qa: item.qa || { score: 0.9, notes: 'Saved to Neon DB' },
      createdAt: new Date().toISOString(),
    };
    try {
      const client = await this.ensureGalleryTable();
      if (client && typeof client.query === 'function') {
        await client.query(
          'INSERT INTO studio_gallery (id, sku, tool, prompt, input_url, output_url, qa, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
          [entry.id, entry.sku, entry.tool, entry.prompt, entry.inputUrl, entry.outputUrl, JSON.stringify(entry.qa), entry.createdAt]
        );
      }
    } catch {}
    return { success: true, asset: entry };
  }
}
