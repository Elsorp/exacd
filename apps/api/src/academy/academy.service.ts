import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';

export interface AcademyCourse {
  id: string;
  code: string;
  title: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'MASTERCLASS';
  durationWeeks: number;
  tuitionGHS: number;
  tuitionUSD: number;
  seatsTotal: number;
  nextCohort: string;
  instructor: string;
  syllabusSummary: string;
}

export interface AcademyEnrollment {
  id: string;
  studentCode: string;
  fullName: string;
  email: string;
  phone: string;
  courseId: string;
  courseTitle: string;
  currency: 'GHS' | 'USD';
  tuitionTotal: number;
  amountPaid: number;
  status: 'PARTIAL_TUITION' | 'PAID_IN_FULL' | 'GRADUATED';
  enrolledAt: string;
}

interface AcademyStore {
  courses: AcademyCourse[];
  enrollments: AcademyEnrollment[];
}

const DATA_FILE = path.resolve(process.cwd(), 'academy-data.json');

const SEED_DATA: AcademyStore = {
  courses: [
    {
      id: 'crs-bespoke-101',
      code: 'EXACD-EDU-101',
      title: 'Bespoke Tailoring & Garment Construction',
      level: 'BEGINNER',
      durationWeeks: 12,
      tuitionGHS: 6500,
      tuitionUSD: 450,
      seatsTotal: 15,
      nextCohort: '2027-01-18',
      instructor: 'Master Tailor Kwame',
      syllabusSummary: '15-point anatomical measuring, canvas interfacing, hand-stitching, and structured jacket assembly.',
    },
    {
      id: 'crs-kente-202',
      code: 'EXACD-EDU-202',
      title: 'Heritage Kente Loom Weaving & Textile Design',
      level: 'INTERMEDIATE',
      durationWeeks: 8,
      tuitionGHS: 5200,
      tuitionUSD: 380,
      seatsTotal: 10,
      nextCohort: '2027-02-01',
      instructor: 'Head of Textiles & Sourcing',
      syllabusSummary: 'Traditional Ashanti & Ewe strip-weaving patterns, natural indigo dyeing, and luxury fabric finishing.',
    },
    {
      id: 'crs-couture-303',
      code: 'EXACD-EDU-303',
      title: 'Runway Couture Draping & Fashion Business',
      level: 'MASTERCLASS',
      durationWeeks: 16,
      tuitionGHS: 9800,
      tuitionUSD: 690,
      seatsTotal: 12,
      nextCohort: '2027-02-15',
      instructor: 'Ex-ACD Creative Director',
      syllabusSummary: '3D mannequin draping, corsetry, collection costing, and international wholesale lookbook launch.',
    },
  ],
  enrollments: [
    {
      id: 'enr-001',
      studentCode: 'STU-2026-014',
      fullName: 'Abena Mensah-Bonsu',
      email: 'abena.mb@example.com',
      phone: '+233244112233',
      courseId: 'crs-bespoke-101',
      courseTitle: 'Bespoke Tailoring & Garment Construction',
      currency: 'GHS',
      tuitionTotal: 6500,
      amountPaid: 3250,
      status: 'PARTIAL_TUITION',
      enrolledAt: '2026-12-10T10:00:00.000Z',
    },
  ],
};

@Injectable()
export class AcademyService {
  private readStore(): AcademyStore {
    try {
      if (fs.existsSync(DATA_FILE)) {
        return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      }
    } catch {}
    this.writeStore(SEED_DATA);
    return SEED_DATA;
  }

  private writeStore(store: AcademyStore) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
  }

  getOverview() {
    const store = this.readStore();
    const coursesWithSeats = store.courses.map((c) => {
      const enrolledCount = store.enrollments.filter((e) => e.courseId === c.id).length;
      return { ...c, enrolledCount, seatsRemaining: Math.max(0, c.seatsTotal - enrolledCount) };
    });
    return { courses: coursesWithSeats, enrollments: store.enrollments };
  }

  createCourse(dto: Partial<AcademyCourse>) {
    if (!dto.title) throw new BadRequestException('Course title is required');
    const store = this.readStore();
    const course: AcademyCourse = {
      id: `crs-${Date.now()}`,
      code: dto.code || `EXACD-EDU-${Math.floor(100 + Math.random() * 899)}`,
      title: dto.title,
      level: (dto.level as any) || 'BEGINNER',
      durationWeeks: Number(dto.durationWeeks || 8),
      tuitionGHS: Number(dto.tuitionGHS || 5000),
      tuitionUSD: Number(dto.tuitionUSD || 350),
      seatsTotal: Number(dto.seatsTotal || 15),
      nextCohort: dto.nextCohort || '2027-02-01',
      instructor: dto.instructor || 'Ex-ACD Senior Faculty',
      syllabusSummary: dto.syllabusSummary || 'Hands-on Accra Atelier studio curriculum.',
    };
    store.courses.push(course);
    this.writeStore(store);
    return course;
  }

  enrollStudent(dto: {
    fullName: string;
    email: string;
    phone: string;
    courseId: string;
    currency?: 'GHS' | 'USD';
    initialDeposit?: number;
  }) {
    if (!dto.fullName || !dto.courseId) throw new BadRequestException('Student name and courseId are required');
    const store = this.readStore();
    const course = store.courses.find((c) => c.id === dto.courseId);
    if (!course) throw new NotFoundException('Academy course not found');

    const currency = dto.currency === 'USD' ? 'USD' : 'GHS';
    const tuitionTotal = currency === 'USD' ? course.tuitionUSD : course.tuitionGHS;
    const paid = dto.initialDeposit !== undefined ? Number(dto.initialDeposit) : Math.round(tuitionTotal * 0.5);

    const enrollment: AcademyEnrollment = {
      id: `enr-${Date.now()}`,
      studentCode: `STU-2026-${Math.floor(100 + Math.random() * 899)}`,
      fullName: dto.fullName.trim(),
      email: dto.email?.trim() || 'student@ex-acd.local',
      phone: dto.phone?.trim() || '',
      courseId: course.id,
      courseTitle: course.title,
      currency,
      tuitionTotal,
      amountPaid: paid,
      status: paid >= tuitionTotal ? 'PAID_IN_FULL' : 'PARTIAL_TUITION',
      enrolledAt: new Date().toISOString(),
    };

    store.enrollments.unshift(enrollment);
    this.writeStore(store);
    return enrollment;
  }

  recordTuitionPayment(enrollmentId: string, amount?: number) {
    const store = this.readStore();
    const enr = store.enrollments.find((e) => e.id === enrollmentId);
    if (!enr) throw new NotFoundException('Student enrollment not found');

    const remaining = Math.max(0, enr.tuitionTotal - enr.amountPaid);
    if (remaining <= 0) throw new BadRequestException('Tuition is already paid in full');

    const pay = amount && amount > 0 ? Number(amount) : remaining;
    enr.amountPaid += pay;
    if (enr.amountPaid >= enr.tuitionTotal) {
      enr.status = 'PAID_IN_FULL';
    }
    this.writeStore(store);
    return enr;
  }
}