#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/73399f8f398fdd35bdd320b15ed3457b7e1877f4ca6838928275051412e72390/contract';
import endContract from '../../snapshots/73399f8f398fdd35bdd320b15ed3457b7e1877f4ca6838928275051412e72390/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/798a135c9e42863f5b24e39ad87eb4ed81671d30495d3961bb4e1141f432ad41/contract';
import startContract from '../../snapshots/798a135c9e42863f5b24e39ad87eb4ed81671d30495d3961bb4e1141f432ad41/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
