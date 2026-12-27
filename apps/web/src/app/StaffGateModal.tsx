"use client";

export type DepartmentRole =
  | "SUPER_ADMIN"
  | "MASTER_TAILOR"
  | "INVENTORY_MANAGER"
  | "SHOWROOM_STYLIST"
  | "WHOLESALE_DIRECTOR"
  | "FINANCE_OFFICER"
  | "ACADEMY_DEAN"
  | "QUALITY_INSPECTOR"
  | "LOGISTICS_LEAD"
  | "CONCIERGE_LEAD"
  | "HR_MANAGER"
  | "MARKETING_DIRECTOR"
  | "REGISTRAR"
  | "TEXTILE_LAB"
  | "VENDOR_DESK";

export interface StaffSession {
  staffId: string;
  email?: string;
  name: string;
  department: string;
  role: DepartmentRole;
  accessToken?: string;
}

export function StaffGateModal() {
  return null;
}
