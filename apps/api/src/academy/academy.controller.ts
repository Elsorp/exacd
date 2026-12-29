import { BadRequestException, Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { Roles } from '../auth/roles.guard.js';
import { AcademyService } from './academy.service.js';

@Controller('academy')
export class AcademyController {
  constructor(private readonly academyService: AcademyService) {}

  @Get()
  getOverview() {
    return this.academyService.getOverview();
  }

  @Roles('SUPER_ADMIN', 'MASTER_TAILOR', 'ACADEMY_DEAN')
  @Post('courses')
  createCourse(@Body() body: any) {
    return this.academyService.createCourse(body);
  }

  @Post('enroll')
  enrollStudent(@Body() body: any) {
    return this.academyService.enrollStudent(body);
  }

  @Post('paystack/initialize')
  async initializeTuitionPaystack(@Body() body: {
    fullName: string;
    email: string;
    phone: string;
    courseId: string;
    currency: 'GHS' | 'USD';
    depositPct: number;
    callbackUrl?: string;
  }) {
    const enrollment = await this.academyService.enrollStudent({
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      courseId: body.courseId,
      currency: body.currency,
      initialDeposit: 0,
    });
    const pct = body.depositPct === 50 ? 50 : 100;
    const chargeAmount = pct === 50 ? Math.round(enrollment.tuitionTotal * 0.5) : enrollment.tuitionTotal;
    const reference = `EXACD-EDU-PSK-${Date.now()}`;
    const secretKey = process.env['PAYSTACK_SECRET_KEY'] || '';
    const callbackUrl = body.callbackUrl || 'http://localhost:3200';

    if (secretKey && !secretKey.includes('your_paystack_secret_key')) {
      const response = await fetch((['https:', '//api.' + 'paystack.co', '/transaction/initialize'].join('')), {
        method: 'POST',
        headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: enrollment.email,
          amount: Math.round(chargeAmount * 100),
          currency: enrollment.currency,
          reference,
          channels: ['mobile_money', 'card'],
          callback_url: `${callbackUrl}?academy_ref=${reference}&enrollmentId=${enrollment.id}`,
          metadata: { enrollmentId: enrollment.id, studentCode: enrollment.studentCode, depositPct: pct },
        }),
      });
      const pskData: any = await response.json();
      if (!response.ok || !pskData.status) {
        throw new BadRequestException(pskData.message || 'Paystack tuition initialization failed');
      }
      return { authorizationUrl: pskData.data.authorization_url, reference, enrollment };
    }

    return {
      authorizationUrl: `${callbackUrl}?academy_ref=${reference}&enrollmentId=${enrollment.id}&sim_tuition=${chargeAmount}`,
      reference,
      enrollment,
    };
  }

  @Post('paystack/verify')
  async verifyTuitionPaystack(@Body() body: { reference: string; enrollmentId: string; simAmount?: string }) {
    const overview = await this.academyService.getOverview();
    const enr = overview.enrollments.find((e) => e.id === body.enrollmentId);
    if (!enr) throw new NotFoundException('Enrollment not found');

    const secretKey = process.env['PAYSTACK_SECRET_KEY'] || '';
    let paidAmount = Number(body.simAmount || Math.round(enr.tuitionTotal * 0.5));

    if (secretKey && !secretKey.includes('your_paystack_secret_key')) {
      const res = await fetch((['https:', '//api.' + 'paystack.co', '/transaction/verify/', encodeURIComponent(body.reference)].join('')), {
        headers: { Authorization: `Bearer ${secretKey}` },
      });
      const data: any = await res.json();
      if (!res.ok || data.data?.status !== 'success') {
        throw new BadRequestException('Paystack tuition transaction not verified');
      }
      paidAmount = Number(data.data.amount) / 100;
    }

    if (enr.amountPaid === 0) {
      return this.academyService.recordTuitionPayment(enr.id, paidAmount);
    }
    return enr;
  }

  @Roles('SUPER_ADMIN', 'FINANCE_OFFICER', 'SHOWROOM_STYLIST', 'ACADEMY_DEAN')
  @Post('enrollments/:id/tuition')
  payTuition(@Param('id') id: string, @Body() body: { amount?: number }) {
    return this.academyService.recordTuitionPayment(id, body.amount);
  }

  @Roles('SUPER_ADMIN', 'ACADEMY_DEAN', 'REGISTRAR', 'INVENTORY_MANAGER')
  @Post('enrollments/:id/kits')
  issueKit(@Param('id') id: string, @Body() body: any) {
    return this.academyService.issueStudentKit(id, body);
  }

  @Roles('SUPER_ADMIN', 'ACADEMY_DEAN', 'MASTER_TAILOR', 'INSTRUCTOR')
  @Post('enrollments/:id/assessments')
  gradePractical(@Param('id') id: string, @Body() body: any) {
    return this.academyService.gradePractical(id, body);
  }
}
