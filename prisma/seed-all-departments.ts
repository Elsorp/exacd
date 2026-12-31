import 'dotenv/config';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { db } from '../src/prisma/db';

async function seedDepartments() {
  console.log('Populating all 18 Ex-ACD department desks, studios, and rosters...');

  const staffList = [
    { staffCode: 'EXACD-001', fullName: 'Ex-ACD Creative Director', email: 'director@ex-acd.com', department: 'Executive & Management', salaryGHS: '18500.00', shift: '08:00 - 17:00 GMT' },
    { staffCode: 'EXACD-002', fullName: 'Master Tailor Kwame Mensah', email: 'tailor@ex-acd.com', department: 'Atelier & Tailoring', salaryGHS: '8200.00', shift: '08:30 - 17:30 GMT' },
    { staffCode: 'EXACD-003', fullName: 'Abena Osei-Bonsu', email: 'inventory@ex-acd.com', department: 'Textiles & Sourcing', salaryGHS: '6500.00', shift: '08:00 - 17:00 GMT' },
    { staffCode: 'EXACD-004', fullName: 'Efua Boateng', email: 'showroom@ex-acd.com', department: 'Osu Showroom & VIP', salaryGHS: '6200.00', shift: '09:30 - 18:30 GMT' },
    { staffCode: 'EXACD-005', fullName: 'Kofi Asante-Appiah', email: 'wholesale@ex-acd.com', department: 'Global B2B Wholesale', salaryGHS: '9400.00', shift: '09:00 - 18:00 GMT' },
    { staffCode: 'EXACD-006', fullName: 'Nana Ama Darko', email: 'finance@ex-acd.com', department: 'Finance & Treasury', salaryGHS: '8800.00', shift: '08:00 - 17:00 GMT' },
    { staffCode: 'EXACD-007', fullName: 'Prof. Akosua Tetteh', email: 'academy@ex-acd.com', department: 'Fashion Academy', salaryGHS: '9100.00', shift: '08:00 - 16:30 GMT' },
    { staffCode: 'EXACD-008', fullName: 'Yaw Adu-Gyamfi', email: 'qa@ex-acd.com', department: 'Quality Control & Finishing', salaryGHS: '5800.00', shift: '08:30 - 17:30 GMT' },
    { staffCode: 'EXACD-009', fullName: 'Kwesi Annan', email: 'logistics@ex-acd.com', department: 'Logistics & Dispatch', salaryGHS: '5400.00', shift: '08:00 - 17:00 GMT' },
    { staffCode: 'EXACD-010', fullName: 'Esi Hammond', email: 'concierge@ex-acd.com', department: 'Customer Care & Concierge', salaryGHS: '5600.00', shift: '09:00 - 18:00 GMT' },
    { staffCode: 'EXACD-011', fullName: 'Adwoa Owusu', email: 'hr@ex-acd.com', department: 'Human Resources & Payroll', salaryGHS: '6900.00', shift: '08:00 - 17:00 GMT' },
    { staffCode: 'EXACD-012', fullName: 'Selorm Agbeko', email: 'marketing@ex-acd.com', department: 'Marketing, PR & Runway', salaryGHS: '7400.00', shift: '09:00 - 18:00 GMT' },
    { staffCode: 'EXACD-013', fullName: 'Maame Yaa Kyei', email: 'admissions@ex-acd.com', department: 'Admissions & Registrar', salaryGHS: '5500.00', shift: '08:00 - 16:30 GMT' },
    { staffCode: 'EXACD-014', fullName: 'Opoku Ware-Boakye', email: 'loomlab@ex-acd.com', department: 'Textile Mill & Loom Lab', salaryGHS: '6800.00', shift: '07:30 - 16:30 GMT' },
    { staffCode: 'EXACD-015', fullName: 'Dzifa Klu', email: 'vendors@ex-acd.com', department: 'Ghana Collective Desk', salaryGHS: '5900.00', shift: '08:30 - 17:30 GMT' },
  ];

  for (const s of staffList) {
    const exists = await db.orm.public.StaffProfile.where({ staffCode: s.staffCode }).first();
    if (!exists) {
      await db.orm.public.StaffProfile.create({
        ...s,
        salaryGHS: new BigNumber(s.salaryGHS),
        status: 'ON_DUTY',
      });
    }
  }

  const resources = [
    { code: 'DESK-PAT-01', name: 'Oak Bespoke Pattern Drafting Table #1', resourceType: 'DRAFTING_TABLE', locationRoom: 'Kpone Atelier Hall A', status: 'AVAILABLE' },
    { code: 'MACH-JUK-01', name: 'Juki DDL-8700 Industrial Lockstitch #1', resourceType: 'SEWING_MACHINE', locationRoom: 'Kpone Sewing Wing', status: 'IN_USE' },
    { code: 'LOOM-BON-01', name: 'Bonwire Double-Heddle Broadloom #1', resourceType: 'WEAVING_LOOM', locationRoom: 'Textile & Kente Lab', status: 'AVAILABLE' },
    { code: 'STUD-CAM-01', name: 'Editorial Runway & AI Lookbook Rig', resourceType: 'PHOTO_STUDIO', locationRoom: 'Osu Flagship Studio', status: 'AVAILABLE' },
  ];

  for (const r of resources) {
    const exists = await db.orm.public.StudioResource.where({ code: r.code }).first();
    if (!exists) await db.orm.public.StudioResource.create(r);
  }

  const batches = [
    { batchCode: 'LOOM-2026-001', weavePattern: 'Adwinasa Royal Gold & Indigo', originTown: 'Bonwire, Ashanti', masterWeaver: 'Nana Kwaku Boateng', dyeType: 'Natural Indigo & Turmeric Silk', stripsTarget: 24, stripsCompleted: 24, status: 'READY_FOR_ATELIER' },
    { batchCode: 'LOOM-2026-002', weavePattern: 'Fatima Ceremonial Crimson', originTown: 'Agotime-Kpetoe, Volta', masterWeaver: 'Togbe Komla Mensah', dyeType: 'Organic Kola & Cochineal', stripsTarget: 24, stripsCompleted: 16, status: 'WEAVING' },
  ];

  for (const b of batches) {
    const exists = await db.orm.public.LoomBatch.where({ batchCode: b.batchCode }).first();
    if (!exists) await db.orm.public.LoomBatch.create(b);
  }

  const courseExists = await db.orm.public.AcademyCourse.where({ code: 'EXACD-EDU-101' }).first();
  if (!courseExists) {
    const course = await db.orm.public.AcademyCourse.create({
      code: 'EXACD-EDU-101',
      title: 'Bespoke Tailoring, Corsetry & Kente Couture',
      level: 'MASTERCLASS',
      durationWeeks: 12,
      tuitionGHS: new BigNumber('4800.00'),
      tuitionUSD: new BigNumber('360.00'),
      instructorName: 'Master Tailor Kwame Mensah',
      syllabusSummary: '15-point anatomical drafting, hand-rolled silk finishing, structured Agbada construction, and digital CLO3D fitting.',
    });
    await db.orm.public.AcademyCohort.create({
      courseId: course.id,
      name: '2027 Q1 Accra Flagship Cohort',
      instructorName: 'Master Tailor Kwame Mensah',
      startDate: new Date('2027-02-01T09:00:00Z'),
      endDate: new Date('2027-04-26T17:00:00Z'),
      maxCapacity: 15,
      status: 'OPEN',
    });
  }

  console.log('All 18 Ex-ACD department desks, looms, studios & courses seeded!');
}

seedDepartments().catch((e) => { console.error(e); process.exit(1); });
