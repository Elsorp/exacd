import * as crypto from 'node:crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AcademyService {
  constructor(private readonly prisma: PrismaService) {}

  private async getUsdToGhsRate(): Promise<BigNumber> {
    const metric = await this.prisma.db.orm.public.SystemMetric.where({ key: 'USD_TO_GHS_RATE_CENTS' }).first();
    const cents = metric?.intValue && metric.intValue > 0 ? metric.intValue : 1520;
    return new BigNumber((cents / 100).toFixed(4));
  }

  async getOverview() {
    const [courses, enrollments, cohorts, schedules] = await Promise.all([
      this.prisma.db.orm.public.AcademyCourse.all(),
      this.prisma.db.orm.public.AcademyEnrollment.all(),
      this.prisma.db.orm.public.AcademyCohort.all(),
      this.prisma.db.orm.public.ClassSchedule.all(),
    ]);
    const courseMap = new Map(courses.map((c) => [c.id, c]));
    const coursesWithSeats = courses.filter((c) => c.isActive).map((c) => {
      const enrolledCount = enrollments.filter((e) => e.courseId === c.id && e.status !== 'DROPPED').length;
      return {
        id: c.id, code: c.code, title: c.title, level: c.level, durationWeeks: c.durationWeeks,
        tuitionGHS: Number(c.tuitionGHS), tuitionUSD: Number(c.tuitionUSD), seatsTotal: c.seatsTotal,
        enrolledCount, seatsRemaining: Math.max(0, c.seatsTotal - enrolledCount),
        nextCohort: c.nextCohortDate, instructor: c.instructorName, syllabusSummary: c.syllabusSummary,
      };
    });
    const formattedEnrollments = enrollments
      .sort((a, b) => new Date(b.enrolledAt).getTime() - new Date(a.enrolledAt).getTime())
      .map((e) => ({
        id: e.id, studentCode: e.studentCode, fullName: e.fullName, email: e.email, phone: e.phone,
        courseId: e.courseId, courseTitle: courseMap.get(e.courseId)?.title ?? 'Ex-ACD Program',
        cohortId: e.cohortId, currency: e.currency, tuitionTotal: Number(e.tuitionTotal),
        amountPaid: Number(e.amountPaid), status: e.status, certificateSerial: e.certificateSerial, enrolledAt: e.enrolledAt,
      }));
    return { courses: coursesWithSeats, enrollments: formattedEnrollments, cohorts, schedules };
  }

  async createCourse(dto: any) {
    if (!dto.title) throw new BadRequestException('Course title is required');
    const created = await this.prisma.db.orm.public.AcademyCourse.create({ id: crypto.randomUUID(),
      code: dto.code || `EXACD-EDU-${Math.floor(100 + Math.random() * 899)}`,
      title: dto.title.trim(),
      level: dto.level || 'BEGINNER',
      durationWeeks: Number(dto.durationWeeks || 8),
      tuitionGHS: new BigNumber(String(dto.tuitionGHS || 5000)),
      tuitionUSD: new BigNumber(String(dto.tuitionUSD || 350)),
      seatsTotal: Number(dto.seatsTotal || 15),
      nextCohortDate: dto.nextCohort || '2027-02-01',
      instructorName: dto.instructor || 'Ex-ACD Senior Faculty',
      syllabusSummary: dto.syllabusSummary || 'Hands-on Accra Atelier studio curriculum.',
      isActive: true,
    });
    return { ...created, tuitionGHS: Number(created.tuitionGHS), tuitionUSD: Number(created.tuitionUSD), nextCohort: created.nextCohortDate, instructor: created.instructorName };
  }

  async enrollStudent(dto: any) {
    if (!dto.fullName || !dto.courseId) throw new BadRequestException('Student name and courseId are required');
    const course = await this.prisma.db.orm.public.AcademyCourse.where({ id: dto.courseId }).first();
    if (!course) throw new NotFoundException('Academy course not found');
    const currency = dto.currency === 'USD' ? 'USD' : 'GHS';
    const tuitionTotalNum = currency === 'USD' ? Number(course.tuitionUSD) : Number(course.tuitionGHS);
    const paidNum = dto.initialDeposit !== undefined ? Number(dto.initialDeposit) : Math.round(tuitionTotalNum * 0.5);
    const matchingUser = dto.email ? await this.prisma.db.orm.public.User.where({ email: dto.email.trim() }).first() : null;
    const cohorts = await this.prisma.db.orm.public.AcademyCohort.where({ courseId: course.id }).all();
    const openCohort = cohorts.find((c) => c.status === 'OPEN') ?? cohorts[0] ?? null;
    const status = paidNum >= tuitionTotalNum ? 'PAID_IN_FULL' : paidNum > 0 ? 'PARTIAL_TUITION' : 'APPLIED';
    const created = await this.prisma.db.orm.public.AcademyEnrollment.create({ id: crypto.randomUUID(),
      studentCode: `EXACD-STU-2027-${Math.floor(100 + Math.random() * 899)}`,
      courseId: course.id, cohortId: dto.cohortId ?? openCohort?.id ?? null, userId: matchingUser?.id ?? null,
      fullName: dto.fullName.trim(), email: dto.email?.trim() || 'student@ex-acd.local', phone: dto.phone?.trim() || '',
      currency, tuitionTotal: new BigNumber(tuitionTotalNum.toFixed(2)), amountPaid: new BigNumber(paidNum.toFixed(2)), status,
    });
    if (paidNum > 0) {
      const fxRate = currency === 'GHS' ? new BigNumber('1') : await this.getUsdToGhsRate();
      await this.prisma.db.orm.public.Payment.create({ id: crypto.randomUUID(),
        enrollmentId: created.id, amount: new BigNumber(paidNum.toFixed(2)), currency, exchangeRateToGHS: fxRate,
        gateway: 'ACADEMY_DESK', reference: `TUITION-${created.studentCode}-${Date.now()}`, isDeposit: true,
      });
    }
    return { ...created, courseTitle: course.title, tuitionTotal: Number(created.tuitionTotal), amountPaid: Number(created.amountPaid) };
  }

  async recordTuitionPayment(enrollmentId: string, amount?: number, reference?: string) {
    const enr = await this.prisma.db.orm.public.AcademyEnrollment.where({ id: enrollmentId }).first();
    if (!enr) throw new NotFoundException('Student enrollment not found');
    const totalNum = Number(enr.tuitionTotal), paidNum = Number(enr.amountPaid);
    const remaining = Math.max(0, totalNum - paidNum);
    if (remaining <= 0) throw new BadRequestException('Tuition is already paid in full');
    const pay = amount && amount > 0 ? Math.min(remaining, Number(amount)) : remaining;
    const nextPaid = paidNum + pay;
    const nextStatus = nextPaid >= totalNum ? 'PAID_IN_FULL' : 'PARTIAL_TUITION';
    await this.prisma.db.orm.public.AcademyEnrollment.where({ id: enrollmentId }).updateFirst({ amountPaid: new BigNumber(nextPaid.toFixed(2)), status: nextStatus });
    const fxRate = enr.currency === 'GHS' ? new BigNumber('1') : await this.getUsdToGhsRate();
    await this.prisma.db.orm.public.Payment.create({ id: crypto.randomUUID(),
      enrollmentId: enr.id, amount: new BigNumber(pay.toFixed(2)), currency: enr.currency, exchangeRateToGHS: fxRate,
      gateway: reference ? 'PAYSTACK' : 'ACADEMY_DESK', reference: reference || `TUITION-${enr.studentCode}-${Date.now()}`, isDeposit: false,
    });
    const course = await this.prisma.db.orm.public.AcademyCourse.where({ id: enr.courseId }).first();
    return { ...enr, courseTitle: course?.title ?? 'Ex-ACD Program', tuitionTotal: totalNum, amountPaid: nextPaid, status: nextStatus };
  }

  async issueStudentKit(enrollmentId: string, dto: { itemLabel: string; quantity: number; rawMaterialId?: string; issuedBy?: string; notes?: string }) {
    const enr = await this.prisma.db.orm.public.AcademyEnrollment.where({ id: enrollmentId }).first();
    if (!enr) throw new NotFoundException('Student enrollment not found');
    const qty = Number(dto.quantity || 1);

    if (dto.rawMaterialId) {
      const mat = await this.prisma.db.orm.public.RawMaterial.where({ id: dto.rawMaterialId }).first();
      if (!mat) throw new NotFoundException('Raw material not found');
      const onHand = Number(mat.quantityOnHand);
      if (onHand < qty) throw new BadRequestException(`Insufficient stock for ${mat.name} (${onHand} available)`);
      await this.prisma.db.orm.public.RawMaterial.where({ id: mat.id }).updateFirst({
        quantityOnHand: new BigNumber((onHand - qty).toFixed(2)),
      });
    }

    return this.prisma.db.orm.public.StudentKitIssuance.create({
      id: crypto.randomUUID(),
      enrollmentId: enr.id,
      itemLabel: dto.itemLabel || 'Atelier Starter Sewing Kit & Calico',
      quantity: new BigNumber(qty.toFixed(2)),
      rawMaterialId: dto.rawMaterialId ?? null,
      issuedBy: dto.issuedBy || 'Academy Registrar',
      notes: dto.notes ?? null,
    });
  }

  async gradePractical(enrollmentId: string, dto: { moduleTitle: string; score: number; maxScore?: number; instructorNote?: string; deliverableUrl?: string }) {
    const enr = await this.prisma.db.orm.public.AcademyEnrollment.where({ id: enrollmentId }).first();
    if (!enr) throw new NotFoundException('Student enrollment not found');

    const score = Number(dto.score);
    const maxScore = Number(dto.maxScore || 100);
    const assessment = await this.prisma.db.orm.public.PracticalAssessment.create({
      id: crypto.randomUUID(),
      enrollmentId: enr.id,
      moduleTitle: dto.moduleTitle || 'Final Garment Construction',
      score: new BigNumber(score.toFixed(2)),
      maxScore: new BigNumber(maxScore.toFixed(2)),
      instructorNote: dto.instructorNote ?? null,
      deliverableUrl: dto.deliverableUrl ?? null,
    });

    if (maxScore > 0 && score / maxScore >= 0.7 && enr.status === 'PAID_IN_FULL' && !enr.certificateSerial) {
      const serial = `EXACD-CERT-2027-${Math.floor(1000 + Math.random() * 9000)}`;
      await this.prisma.db.orm.public.AcademyEnrollment.where({ id: enr.id }).updateFirst({
        status: 'GRADUATED',
        certificateSerial: serial,
      });
    }

    return assessment;
  }
}
