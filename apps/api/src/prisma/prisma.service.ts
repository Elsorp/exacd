import { Injectable } from '@nestjs/common';
import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

const contract = contractFromJson<Contract>(contractJson);

@Injectable()
export class PrismaService {
  public readonly db = postgres({
    contract,
    url: process.env['DATABASE_URL']!,
  });
}
