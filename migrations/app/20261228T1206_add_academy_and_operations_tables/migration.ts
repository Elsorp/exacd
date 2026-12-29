#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/4aa041c57fa40850cad9d85f922a041c52e566c46e94c5708a17f6caa72ab6f3/contract';
import endContract from '../../snapshots/4aa041c57fa40850cad9d85f922a041c52e566c46e94c5708a17f6caa72ab6f3/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/73399f8f398fdd35bdd320b15ed3457b7e1877f4ca6838928275051412e72390/contract';
import startContract from '../../snapshots/73399f8f398fdd35bdd320b15ed3457b7e1877f4ca6838928275051412e72390/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'CourseLevel',
        members: ['BEGINNER', 'INTERMEDIATE', 'MASTERCLASS'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'EnrollmentStatus',
        members: ['APPLIED', 'PARTIAL_TUITION', 'PAID_IN_FULL', 'GRADUATED', 'DROPPED'],
      }),
      this.addNativeEnumValue({ schema: 'public', typeName: 'UserRole', value: 'ACADEMY_DEAN' }),
      this.addNativeEnumValue({ schema: 'public', typeName: 'UserRole', value: 'INSTRUCTOR' }),
      this.addNativeEnumValue({ schema: 'public', typeName: 'UserRole', value: 'STUDENT' }),
      this.addNativeEnumValue({ schema: 'public', typeName: 'UserRole', value: 'FINANCE_OFFICER' }),
      this.addNativeEnumValue({ schema: 'public', typeName: 'UserRole', value: 'QA_LEAD' }),
      this.addNativeEnumValue({
        schema: 'public',
        typeName: 'UserRole',
        value: 'LOGISTICS_COORDINATOR',
      }),
      this.addNativeEnumValue({ schema: 'public', typeName: 'UserRole', value: 'CONCIERGE_LEAD' }),
      this.addNativeEnumValue({ schema: 'public', typeName: 'UserRole', value: 'HR_MANAGER' }),
      this.addNativeEnumValue({
        schema: 'public',
        typeName: 'UserRole',
        value: 'MARKETING_MANAGER',
      }),
      this.createTable({
        schema: 'public',
        table: 'AcademyCohort',
        columns: [
          col('courseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('endDate', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('instructorName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('maxCapacity', 'int4', {
            notNull: true,
            default: lit(15),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('startDate', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('OPEN'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'], { name: 'AcademyCohort_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'AcademyCourse',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('durationWeeks', 'int4', {
            notNull: true,
            default: lit(8),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('instructorName', 'text', {
            notNull: true,
            default: lit('Ex-ACD Senior Faculty'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('isActive', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('level', '"CourseLevel"', {
            notNull: true,
            default: lit('BEGINNER'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'CourseLevel' } },
          }),
          col('nextCohortDate', 'text', {
            notNull: true,
            default: lit('2027-02-01'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('seatsTotal', 'int4', {
            notNull: true,
            default: lit(15),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('syllabusSummary', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tuitionGHS', 'numeric(10,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col('tuitionUSD', 'numeric(10,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 10, scale: 2 },
            },
          }),
        ],
        constraints: [primaryKey(['id'], { name: 'AcademyCourse_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'AcademyEnrollment',
        columns: [
          col('amountPaid', 'numeric(12,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col('certificateSerial', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('cohortId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('courseId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('currency', '"CurrencyCode"', {
            notNull: true,
            default: lit('GHS'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'CurrencyCode' } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('enrolledAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('fullName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('portfolioUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', '"EnrollmentStatus"', {
            notNull: true,
            default: lit('PARTIAL_TUITION'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'EnrollmentStatus' } },
          }),
          col('studentCode', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tuitionTotal', 'numeric(12,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col('userId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'AcademyEnrollment_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'ClassSchedule',
        columns: [
          col('cohortId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('dayOfWeek', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('endTime', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sessionTopic', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('startTime', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('studioResourceId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'ClassSchedule_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'InvestorInquiry',
        columns: [
          col('amountRange', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('fullName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notes', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('organization', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('tier', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'InvestorInquiry_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'LoomBatch',
        columns: [
          col('batchCode', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('dyeType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('masterWeaver', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('originTown', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('rawMaterialId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('WEAVING'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('stripsCompleted', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('stripsTarget', 'int4', {
            notNull: true,
            default: lit(24),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('weavePattern', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'LoomBatch_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'MarketingCampaign',
        columns: [
          col('city', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('date', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('rsvps', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('LIVE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'MarketingCampaign_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'MaterialLot',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('initialQuantity', 'numeric(10,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col('lotNumber', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('quantityRemaining', 'numeric(10,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col('rawMaterialId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('receivedAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('rollCode', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('shrinkagePct', 'numeric(5,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 5, scale: 2 } },
          }),
          col('supplierName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'MaterialLot_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'PracticalAssessment',
        columns: [
          col('deliverableUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('enrollmentId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('gradedAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('instructorNote', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('maxScore', 'numeric(5,2)', {
            notNull: true,
            default: lit('100.00'),
            codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 5, scale: 2 } },
          }),
          col('moduleTitle', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('score', 'numeric(5,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 5, scale: 2 } },
          }),
        ],
        constraints: [primaryKey(['id'], { name: 'PracticalAssessment_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'QualityCheck',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('note', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('passed', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('productionJobId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'], { name: 'QualityCheck_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'Shipment',
        columns: [
          col('carrier', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('dispatched', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('orderId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('waybill', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'Shipment_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'StaffProfile',
        columns: [
          col('department', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('fullName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('salaryGHS', 'numeric(10,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col('shift', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('staffCode', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('ON_DUTY'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('userId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'StaffProfile_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'StudentKitIssuance',
        columns: [
          col('enrollmentId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('issuedAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('issuedBy', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('itemLabel', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('quantity', 'numeric(8,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 8, scale: 2 } },
          }),
          col('rawMaterialId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'StudentKitIssuance_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'StudioResource',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('locationRoom', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('resourceType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('AVAILABLE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'], { name: 'StudioResource_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'SystemMetric',
        columns: [
          col('intValue', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['key'], { name: 'SystemMetric_pkey' })],
      }),
      this.createTable({
        schema: 'public',
        table: 'VendorListing',
        columns: [
          col('approved', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('location', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ownerName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('priceGHS', 'numeric(10,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col('priceUSD', 'numeric(10,2)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 10, scale: 2 },
            },
          }),
          col('productTitle', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('shopName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'], { name: 'VendorListing_pkey' })],
      }),
      this.addColumn({
        schema: 'public',
        table: 'OrderItem',
        column: col('enrollmentId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'OrderItem',
        column: col('exchangeRateToGHS', 'numeric(10,4)', {
          notNull: true,
          default: lit('1.0000'),
          codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 10, scale: 4 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Payment',
        column: col('enrollmentId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Payment',
        column: col('exchangeRateToGHS', 'numeric(10,4)', {
          notNull: true,
          default: lit('1.0000'),
          codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 10, scale: 4 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('constructionSpecs', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('estimatedLaborCostGHS', 'numeric(10,2)', {
          notNull: true,
          default: lit('0.00'),
          codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 10, scale: 2 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('techPackUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProductionJob',
        column: col('isLaborPaid', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProductionJob',
        column: col('laborPayoutGHS', 'numeric(10,2)', {
          notNull: true,
          default: lit('0.00'),
          codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 10, scale: 2 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProductionJob',
        column: col('materialWastageQty', 'numeric(8,2)', {
          notNull: true,
          default: lit('0.00'),
          codecRef: { codecId: 'pg/numeric-bignumber@1', typeParams: { precision: 8, scale: 2 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProductionJob',
        column: col('stageHistory', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
      }),
      this.dropNotNull({ schema: 'public', table: 'OrderItem', column: 'orderId' }),
      this.dropNotNull({ schema: 'public', table: 'Payment', column: 'orderId' }),
      this.createIndex({
        schema: 'public',
        table: 'AcademyCourse',
        index: 'AcademyCourse_code_key',
        columns: ['code'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'AcademyEnrollment',
        index: 'AcademyEnrollment_studentCode_key',
        columns: ['studentCode'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'LoomBatch',
        index: 'LoomBatch_batchCode_key',
        columns: ['batchCode'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'MaterialLot',
        index: 'MaterialLot_rollCode_key',
        columns: ['rollCode'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'QualityCheck',
        index: 'QualityCheck_productionJobId_key',
        columns: ['productionJobId'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'Shipment',
        index: 'Shipment_orderId_key',
        columns: ['orderId'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'StaffProfile',
        index: 'StaffProfile_staffCode_key',
        columns: ['staffCode'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'StaffProfile',
        index: 'StaffProfile_userId_key',
        columns: ['userId'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'StudioResource',
        index: 'StudioResource_code_key',
        columns: ['code'],
        extras: { unique: true },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AcademyCohort',
        foreignKey: {
          name: 'AcademyCohort_courseId_fkey',
          columns: ['courseId'],
          references: { schema: 'public', table: 'AcademyCourse', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AcademyEnrollment',
        foreignKey: {
          name: 'AcademyEnrollment_cohortId_fkey',
          columns: ['cohortId'],
          references: { schema: 'public', table: 'AcademyCohort', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AcademyEnrollment',
        foreignKey: {
          name: 'AcademyEnrollment_courseId_fkey',
          columns: ['courseId'],
          references: { schema: 'public', table: 'AcademyCourse', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AcademyEnrollment',
        foreignKey: {
          name: 'AcademyEnrollment_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ClassSchedule',
        foreignKey: {
          name: 'ClassSchedule_cohortId_fkey',
          columns: ['cohortId'],
          references: { schema: 'public', table: 'AcademyCohort', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ClassSchedule',
        foreignKey: {
          name: 'ClassSchedule_studioResourceId_fkey',
          columns: ['studioResourceId'],
          references: { schema: 'public', table: 'StudioResource', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'LoomBatch',
        foreignKey: {
          name: 'LoomBatch_rawMaterialId_fkey',
          columns: ['rawMaterialId'],
          references: { schema: 'public', table: 'RawMaterial', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'MaterialLot',
        foreignKey: {
          name: 'MaterialLot_rawMaterialId_fkey',
          columns: ['rawMaterialId'],
          references: { schema: 'public', table: 'RawMaterial', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'OrderItem',
        foreignKey: {
          name: 'Payment_enrollmentId_fkey',
          columns: ['enrollmentId'],
          references: { schema: 'public', table: 'AcademyEnrollment', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Payment',
        foreignKey: {
          name: 'Payment_enrollmentId_fkey',
          columns: ['enrollmentId'],
          references: { schema: 'public', table: 'AcademyEnrollment', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'PracticalAssessment',
        foreignKey: {
          name: 'PracticalAssessment_enrollmentId_fkey',
          columns: ['enrollmentId'],
          references: { schema: 'public', table: 'AcademyEnrollment', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'QualityCheck',
        foreignKey: {
          name: 'QualityCheck_productionJobId_fkey',
          columns: ['productionJobId'],
          references: { schema: 'public', table: 'ProductionJob', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Shipment',
        foreignKey: {
          name: 'Shipment_orderId_fkey',
          columns: ['orderId'],
          references: { schema: 'public', table: 'Order', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'StaffProfile',
        foreignKey: {
          name: 'StaffProfile_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'StudentKitIssuance',
        foreignKey: {
          name: 'StudentKitIssuance_enrollmentId_fkey',
          columns: ['enrollmentId'],
          references: { schema: 'public', table: 'AcademyEnrollment', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'StudentKitIssuance',
        foreignKey: {
          name: 'StudentKitIssuance_rawMaterialId_fkey',
          columns: ['rawMaterialId'],
          references: { schema: 'public', table: 'RawMaterial', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
