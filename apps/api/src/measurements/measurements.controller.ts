import { Body, Controller, Get, Post } from '@nestjs/common';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('measurements')
export class MeasurementsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  getAll() {
    return this.prisma.db.orm.public.MeasurementProfile.all();
  }

  @Post()
  async create(@Body() body: Record<string, any>) {
    const decimalFields = [
      'neck', 'chest', 'waist', 'hips', 'shoulderWidth', 'sleeveLength',
      'bicep', 'wrist', 'shirtLength', 'jacketLength', 'inseam',
      'outseam', 'thigh', 'calf', 'footLength',
    ];
    const data: Record<string, any> = {
      userId: body.userId,
      profileLabel: body.profileLabel || 'Standard Tailoring Profile',
      unit: body.unit || 'CM',
      postureNotes: body.postureNotes || '',
    };
    for (const f of decimalFields) {
      if (body[f] !== undefined && body[f] !== '') {
        data[f] = new BigNumber(String(body[f]));
      }
    }
    return this.prisma.db.orm.public.MeasurementProfile.create(data as any);
  }
}
