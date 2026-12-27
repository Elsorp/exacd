import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface OperationsStore {
  qa: Record<string, { passed: boolean; note: string; updatedAt: string }>;
  logistics: Record<string, { carrier: string; waybill: string; dispatched: boolean; updatedAt: string }>;
  concierge: Array<{ id: string; customerId: string; customerName: string; phone: string; notes: string; scheduledAt: string; status: string }>;
  hr: Array<{ id: string; name: string; department: string; email: string; shift: string; salaryGHS: number; status: 'ON_DUTY' | 'ON_LEAVE' }>;
  marketing: Array<{ id: string; title: string; city: string; date: string; rsvps: number; status: 'LIVE' | 'PLANNING' | 'COMPLETED' }>;
  visitorCount?: number;
  looms: Array<{ id: string; batchCode: string; weavePattern: string; originTown: string; masterWeaver: string; stripsCompleted: number; stripsTarget: number; dyeType: string; status: 'WEAVING' | 'DYEING' | 'READY_FOR_ATELIER' }>;
  investors: Array<{ id: string; fullName: string; organization: string; email: string; phone: string; tier: string; amountRange: string; notes: string; createdAt: string }>;
  vendors: Array<{
    id: string;
    shopName: string;
    ownerName: string;
    location: string;
    phone: string;
    category: string;
    productTitle: string;
    priceGHS: number;
    priceUSD: number;
    description: string;
    approved: boolean;
    createdAt: string;
  }>;
}

const DATA_FILE = path.resolve(process.cwd(), 'operations-data.json');

const SEED_OPS: OperationsStore = {
  qa: {},
  logistics: {},
  concierge: [],
  hr: [
    { id: 'EXACD-001', name: 'Ex-ACD Creative Director', department: 'Executive & Management', email: 'director@ex-acd.com', shift: '09:00 - 18:00', salaryGHS: 14500, status: 'ON_DUTY' },
    { id: 'EXACD-002', name: 'Master Tailor Kwame', department: 'Atelier & Tailoring', email: 'tailor@ex-acd.com', shift: '08:30 - 17:30', salaryGHS: 7800, status: 'ON_DUTY' },
    { id: 'EXACD-003', name: 'Head of Textiles & Sourcing', department: 'Textiles & Sourcing', email: 'inventory@ex-acd.com', shift: '08:30 - 17:30', salaryGHS: 6500, status: 'ON_DUTY' },
    { id: 'EXACD-004', name: 'Osu Showroom Lead Stylist', department: 'Osu Showroom & VIP', email: 'showroom@ex-acd.com', shift: '10:00 - 19:00', salaryGHS: 6200, status: 'ON_DUTY' },
    { id: 'EXACD-005', name: 'Global Wholesale Director', department: 'Global B2B Wholesale', email: 'wholesale@ex-acd.com', shift: '09:00 - 18:00', salaryGHS: 9200, status: 'ON_DUTY' },
    { id: 'EXACD-006', name: 'Accra Finance Controller', department: 'Finance & Treasury', email: 'finance@ex-acd.com', shift: '09:00 - 17:00', salaryGHS: 8500, status: 'ON_DUTY' },
    { id: 'EXACD-007', name: 'Ex-ACD Academy Dean', department: 'Fashion Academy', email: 'academy@ex-acd.com', shift: '09:00 - 17:00', salaryGHS: 7400, status: 'ON_DUTY' },
    { id: 'EXACD-008', name: 'Osu QA & Finishing Lead', department: 'Quality Control & Finishing', email: 'qa@ex-acd.com', shift: '09:00 - 18:00', salaryGHS: 5400, status: 'ON_DUTY' },
    { id: 'EXACD-009', name: 'Accra Dispatch Coordinator', department: 'Logistics & Dispatch', email: 'logistics@ex-acd.com', shift: '09:00 - 18:00', salaryGHS: 4800, status: 'ON_DUTY' },
    { id: 'EXACD-010', name: 'VIP Concierge Lead', department: 'Customer Care & Concierge', email: 'concierge@ex-acd.com', shift: '10:00 - 19:00', salaryGHS: 5100, status: 'ON_DUTY' },
    { id: 'EXACD-011', name: 'HR & People Operations Lead', department: 'Human Resources & Payroll', email: 'hr@ex-acd.com', shift: '09:00 - 17:00', salaryGHS: 6800, status: 'ON_DUTY' },
    { id: 'EXACD-012', name: 'Runway PR & Brand Manager', department: 'Marketing, PR & Runway', email: 'marketing@ex-acd.com', shift: '09:30 - 18:30', salaryGHS: 7100, status: 'ON_DUTY' },
  ],
  marketing: [
    { id: 'CMP-01', title: 'Accra Heritage & Street 2027 Private Trunk Show', city: 'Osu Flagship, Accra', date: '2027-01-24', rsvps: 84, status: 'LIVE' },
    { id: 'CMP-02', title: 'London Fashion Week - Bonwire Silk Capsule', city: 'Mayfair, London', date: '2027-02-20', rsvps: 140, status: 'PLANNING' },
    { id: 'CMP-03', title: 'Paris Showroom Buyer Preview & Press Day', city: 'Le Marais, Paris', date: '2027-03-04', rsvps: 62, status: 'PLANNING' },
  ],
  visitorCount: 14280,
  looms: [
    { id: 'LOOM-01', batchCode: 'BNW-2027-01', weavePattern: 'Asasia Royal Gold & Obsidian Silk', originTown: 'Bonwire, Ashanti', masterWeaver: 'Nana Yaw Mensah', stripsCompleted: 18, stripsTarget: 24, dyeType: 'Natural Gold & Indigo Silk', status: 'WEAVING' },
    { id: 'LOOM-02', batchCode: 'AGT-2027-02', weavePattern: 'Adanudo Ceremonial Ewe Strip', originTown: 'Agotime-Kpetoe, Volta', masterWeaver: 'Togbe Kwasi', stripsCompleted: 24, stripsTarget: 24, dyeType: 'Organic Cotton & Raw Silk', status: 'READY_FOR_ATELIER' },
    { id: 'LOOM-03', batchCode: 'TML-2027-03', weavePattern: 'Heavyweight Indigo Fugu Strip', originTown: 'Tamale, Northern', masterWeaver: 'Ibrahim Abdulai', stripsCompleted: 9, stripsTarget: 20, dyeType: 'Fermented Natural Indigo', status: 'DYEING' },
  ],
  investors: [],
  vendors: [
    {
      id: 'VND-01',
      shopName: 'Bonwire Royal Looms Guild',
      ownerName: 'Nana Yaw Mensah',
      location: 'Bonwire, Ashanti Region',
      phone: '+233244551100',
      category: 'Handwoven Kente & Textiles',
      productTitle: '24-Strip Asasia Royal Silk Kente Cloth (Full Piece)',
      priceGHS: 3800,
      priceUSD: 265,
      description: 'Authentic double-weave Bonwire silk Kente cloth hand-loomed over 21 days with gold metallic accents.',
      approved: true,
      createdAt: '2026-12-18T10:00:00.000Z',
    },
    {
      id: 'VND-02',
      shopName: 'Krobo Heritage Glass & Brass',
      ownerName: 'Akosua Tetteh',
      location: 'Odumase-Krobo, Eastern Region',
      phone: '+233208844220',
      category: 'Artisan Jewelry & Accessories',
      productTitle: 'Recycled Powder-Glass & Lost-Wax Brass Collar Set',
      priceGHS: 650,
      priceUSD: 48,
      description: 'Hand-kilned Krobo powder-glass beads paired with Ashanti lost-wax cast brass pendants.',
      approved: true,
      createdAt: '2026-12-19T12:00:00.000Z',
    },
    {
      id: 'VND-03',
      shopName: 'Tamale Smock & Fugu Collective',
      ownerName: 'Ibrahim Abdulai',
      location: 'Tamale, Northern Region',
      phone: '+233249912345',
      category: 'Northern Fugu & Batakari',
      productTitle: 'Hand-Spun Indigo Strip Fugu Tunic & Hat',
      priceGHS: 1450,
      priceUSD: 105,
      description: 'Heavyweight hand-loomed northern cotton strip smock with intricate hand-embroidered neckline.',
      approved: true,
      createdAt: '2026-12-20T14:00:00.000Z',
    },
  ],
};

@Injectable()
export class OperationsService {
  private readStore(): OperationsStore {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        return {
          ...SEED_OPS,
          ...parsed,
          visitorCount: typeof parsed.visitorCount === 'number' ? parsed.visitorCount : 14280,
          looms: Array.isArray(parsed.looms) ? parsed.looms : SEED_OPS.looms,
          investors: Array.isArray(parsed.investors) ? parsed.investors : [],
          vendors: Array.isArray(parsed.vendors) ? parsed.vendors : SEED_OPS.vendors,
        };
      }
    } catch {}
    this.writeStore(SEED_OPS);
    return SEED_OPS;
  }

  private writeStore(store: OperationsStore) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
  }

  getAll() {
    return this.readStore();
  }

  saveQa(jobId: string, passed: boolean, note: string) {
    const store = this.readStore();
    store.qa[jobId] = { passed, note: note || '', updatedAt: new Date().toISOString() };
    this.writeStore(store);
    return store.qa[jobId];
  }

  saveLogistics(orderId: string, carrier: string, waybill: string, dispatched: boolean) {
    const store = this.readStore();
    store.logistics[orderId] = { carrier, waybill, dispatched, updatedAt: new Date().toISOString() };
    this.writeStore(store);
    return store.logistics[orderId];
  }

  addConcierge(dto: { customerId: string; customerName: string; phone: string; notes: string }) {
    const store = this.readStore();
    const item = {
      id: `FIT-${Date.now()}`,
      customerId: dto.customerId || '',
      customerName: dto.customerName || 'VIP Client',
      phone: dto.phone || '',
      notes: dto.notes,
      scheduledAt: new Date().toISOString(),
      status: 'CONFIRMED',
    };
    store.concierge.unshift(item);
    this.writeStore(store);
    return item;
  }

  toggleHrStatus(staffId: string) {
    const store = this.readStore();
    const member = store.hr.find((m) => m.id === staffId);
    if (member) {
      member.status = member.status === 'ON_DUTY' ? 'ON_LEAVE' : 'ON_DUTY';
      this.writeStore(store);
    }
    return member;
  }

  addCampaign(dto: { title: string; city: string; date: string }) {
    const store = this.readStore();
    const item = {
      id: `CMP-${Date.now()}`,
      title: dto.title,
      city: dto.city || 'Accra',
      date: dto.date || '2027-03-15',
      rsvps: 1,
      status: 'LIVE' as const,
    };
    store.marketing.unshift(item);
    this.writeStore(store);
    return item;
  }

  rsvpCampaign(id: string) {
    const store = this.readStore();
    const cmp = store.marketing.find((c) => c.id === id);
    if (cmp) {
      cmp.rsvps += 1;
      this.writeStore(store);
    }
    return cmp;
  }

  addInvestor(dto: { fullName: string; organization: string; email: string; phone: string; tier: string; amountRange: string; notes: string }) {
    const store = this.readStore();
    const item = {
      id: `INV-${Date.now()}`,
      fullName: dto.fullName,
      organization: dto.organization || 'Private Angel Investor',
      email: dto.email,
      phone: dto.phone || '',
      tier: dto.tier || 'Equity & Atelier Expansion',
      amountRange: dto.amountRange || '$25,000 - $100,000',
      notes: dto.notes || '',
      createdAt: new Date().toISOString(),
    };
    store.investors.unshift(item);
    this.writeStore(store);
    return item;
  }

  addVendorListing(dto: {
    shopName: string;
    ownerName: string;
    location: string;
    phone: string;
    category: string;
    productTitle: string;
    priceGHS: number;
    priceUSD: number;
    description: string;
  }) {
    const store = this.readStore();
    const item = {
      id: `VND-${Date.now()}`,
      shopName: dto.shopName,
      ownerName: dto.ownerName,
      location: dto.location || 'Accra, Ghana',
      phone: dto.phone || '',
      category: dto.category || 'Artisan Craft & Textiles',
      productTitle: dto.productTitle,
      priceGHS: Number(dto.priceGHS || 500),
      priceUSD: Number(dto.priceUSD || 38),
      description: dto.description || '',
      approved: true,
      createdAt: new Date().toISOString(),
    };
    store.vendors.unshift(item);
    this.writeStore(store);
    return item;
  }
  addLoomBatch(dto: { weavePattern: string; originTown: string; masterWeaver: string; stripsTarget: number; dyeType: string }) {
    const store = this.readStore();
    const item = {
      id: `LOOM-${Date.now()}`,
      batchCode: `BNW-2027-${Math.floor(10 + Math.random() * 89)}`,
      weavePattern: dto.weavePattern,
      originTown: dto.originTown || 'Bonwire, Ashanti',
      masterWeaver: dto.masterWeaver || 'Master Weaver',
      stripsCompleted: 0,
      stripsTarget: Number(dto.stripsTarget || 24),
      dyeType: dto.dyeType || 'Natural Silk & Indigo',
      status: 'WEAVING' as const,
    };
    store.looms.unshift(item);
    this.writeStore(store);
    return item;
  }

  advanceLoomBatch(id: string) {
    const store = this.readStore();
    const loom = store.looms.find((l) => l.id === id);
    if (loom) {
      loom.stripsCompleted = Math.min(loom.stripsTarget, loom.stripsCompleted + 6);
      if (loom.stripsCompleted >= loom.stripsTarget) {
        loom.status = 'READY_FOR_ATELIER';
      }
      this.writeStore(store);
    }
    return loom;
  }

  toggleVendorApproval(id: string) {
    const store = this.readStore();
    const v = store.vendors.find((x) => x.id === id);
    if (v) {
      v.approved = !v.approved;
      this.writeStore(store);
    }
    return v;
  }
  recordVisit(increment = true) {
    const store = this.readStore();
    const current = typeof store.visitorCount === 'number' ? store.visitorCount : 14280;
    const nextCount = increment ? current + 1 : current;
    if (increment) {
      store.visitorCount = nextCount;
      this.writeStore(store);
    }
    return { count: nextCount };
  }
}
