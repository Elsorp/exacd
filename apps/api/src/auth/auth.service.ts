import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as crypto from 'node:crypto';

export type DepartmentRole =
  | 'SUPER_ADMIN'
  | 'MASTER_TAILOR'
  | 'INVENTORY_MANAGER'
  | 'SHOWROOM_STYLIST'
  | 'WHOLESALE_DIRECTOR'
  | 'FINANCE_OFFICER'
  | 'ACADEMY_DEAN'
  | 'QUALITY_INSPECTOR'
  | 'LOGISTICS_LEAD'
  | 'CONCIERGE_LEAD'
  | 'HR_MANAGER'
  | 'MARKETING_DIRECTOR'
  | 'REGISTRAR'
  | 'TEXTILE_LAB'
  | 'VENDOR_DESK'
  | 'INSTRUCTOR'
  | 'STUDENT'
  | 'QA_LEAD'
  | 'LOGISTICS_COORDINATOR'
  | 'MARKETING_MANAGER';

export interface StaffAccount {
  staffId: string;
  email: string;
  name: string;
  department: string;
  role: DepartmentRole;
  defaultPassword: string;
}

const STAFF_ACCOUNTS: StaffAccount[] = [
  { role: 'SUPER_ADMIN', department: 'Executive & Management', staffId: 'EXACD-001', email: 'director@ex-acd.com', name: 'Ex-ACD Creative Director', defaultPassword: 'ExACD@2026' },
  { role: 'MASTER_TAILOR', department: 'Atelier & Tailoring', staffId: 'EXACD-002', email: 'tailor@ex-acd.com', name: 'Master Tailor Kwame', defaultPassword: 'Tailor@2026' },
  { role: 'INVENTORY_MANAGER', department: 'Textiles & Sourcing', staffId: 'EXACD-003', email: 'inventory@ex-acd.com', name: 'Head of Textiles & Sourcing', defaultPassword: 'Stock@2026' },
  { role: 'SHOWROOM_STYLIST', department: 'Osu Showroom & VIP', staffId: 'EXACD-004', email: 'showroom@ex-acd.com', name: 'Osu Showroom Lead Stylist', defaultPassword: 'Showroom@2026' },
  { role: 'WHOLESALE_DIRECTOR', department: 'Global B2B Wholesale', staffId: 'EXACD-005', email: 'wholesale@ex-acd.com', name: 'Global Wholesale Director', defaultPassword: 'Wholesale@2026' },
  { role: 'FINANCE_OFFICER', department: 'Finance & Treasury', staffId: 'EXACD-006', email: 'finance@ex-acd.com', name: 'Accra Finance Controller', defaultPassword: 'Finance@2026' },
  { role: 'ACADEMY_DEAN', department: 'Fashion Academy', staffId: 'EXACD-007', email: 'academy@ex-acd.com', name: 'Ex-ACD Academy Dean', defaultPassword: 'Academy@2026' },
  { role: 'QUALITY_INSPECTOR', department: 'Quality Control & Finishing', staffId: 'EXACD-008', email: 'qa@ex-acd.com', name: 'Osu QA & Finishing Lead', defaultPassword: 'Quality@2026' },
  { role: 'LOGISTICS_LEAD', department: 'Logistics & Dispatch', staffId: 'EXACD-009', email: 'logistics@ex-acd.com', name: 'Accra Dispatch Coordinator', defaultPassword: 'Logistics@2026' },
  { role: 'CONCIERGE_LEAD', department: 'Customer Care & Concierge', staffId: 'EXACD-010', email: 'concierge@ex-acd.com', name: 'VIP Concierge Lead', defaultPassword: 'Concierge@2026' },
  { role: 'HR_MANAGER', department: 'Human Resources & Payroll', staffId: 'EXACD-011', email: 'hr@ex-acd.com', name: 'HR & People Operations Lead', defaultPassword: 'Hr@2026' },
  { role: 'MARKETING_DIRECTOR', department: 'Marketing, PR & Runway', staffId: 'EXACD-012', email: 'marketing@ex-acd.com', name: 'Runway PR & Brand Manager', defaultPassword: 'Marketing@2026' },
  { role: 'REGISTRAR', department: 'Admissions & Student Registrar', staffId: 'EXACD-013', email: 'admissions@ex-acd.com', name: 'Academy Admissions Registrar', defaultPassword: 'Registrar@2026' },
  { role: 'TEXTILE_LAB', department: 'Textile Mill & Kente Loom Lab', staffId: 'EXACD-014', email: 'loomlab@ex-acd.com', name: 'Bonwire Master Weaver Lead', defaultPassword: 'Loom@2026' },
  { role: 'VENDOR_DESK', department: 'Ghana Collective Vendor Desk', staffId: 'EXACD-015', email: 'vendors@ex-acd.com', name: 'Ghana Artisan Collective Lead', defaultPassword: 'Vendors@2026' },
];

@Injectable()
export class AuthService {
  private getSecret(): string {
    return process.env['JWT_SECRET'] || 'ex-acd-accra-atelier-secret-2026';
  }

  private signToken(payload: Record<string, any>): string {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const body = Buffer.from(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12 })).toString('base64url');
    const sig = crypto.createHmac('sha256', this.getSecret()).update(`${header}.${body}`).digest('base64url');
    return `${header}.${body}.${sig}`;
  }

  verifyToken(token: string): any {
    const parts = token.split('.');
    if (parts.length !== 3) throw new UnauthorizedException('Malformed session token');
    const [header, body, sig] = parts;
    const expected = crypto.createHmac('sha256', this.getSecret()).update(`${header}.${body}`).digest('base64url');
    if (sig !== expected) throw new UnauthorizedException('Invalid session signature');
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Session expired');
    }
    return decoded;
  }

  loginStaff(email: string, password: string) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const account = STAFF_ACCOUNTS.find((a) => a.email.toLowerCase() === cleanEmail);
    if (!account || (password || '').trim() !== account.defaultPassword) {
      throw new UnauthorizedException('Invalid staff email or password');
    }
    const session = { staffId: account.staffId, email: account.email, name: account.name, department: account.department, role: account.role };
    return { accessToken: this.signToken(session), session };
  }
}

