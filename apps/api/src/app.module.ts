import { OperationsController } from './operations/operations.controller.js';
import { OperationsService } from './operations/operations.service.js';
import { AcademyService } from './academy/academy.service.js';
import { AcademyController } from './academy/academy.controller.js';
import { InvoiceService } from './notifications/invoice.service.js';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';
import { CatalogService } from './catalog/catalog.service.js';
import { CatalogController } from './catalog/catalog.controller.js';
import { OrdersService } from './orders/orders.service.js';
import { OrdersController } from './orders/orders.controller.js';
import { MeasurementsController } from './measurements/measurements.controller.js';
import { PosController } from './pos/pos.controller.js';
import { PaymentsController } from './payments/payments.controller.js';
import { WhatsAppService } from './notifications/whatsapp.service.js';
import { AuthService } from './auth/auth.service.js';
import { AuthController } from './auth/auth.controller.js';
import { StaffRolesGuard } from './auth/roles.guard.js';

@Module({
  imports: [],
  controllers: [
    AppController,
    AuthController,
    CatalogController,
    OrdersController,
    MeasurementsController,
    PosController,
    PaymentsController, AcademyController, OperationsController,
  ],
  providers: [
    AppService,
    PrismaService,
    CatalogService,
    OrdersService,
    WhatsAppService, InvoiceService, AcademyService, OperationsService,
    AuthService,
    { provide: APP_GUARD, useClass: StaffRolesGuard },
  ],
})
export class AppModule {}
