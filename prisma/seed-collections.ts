import 'dotenv/config';
import * as crypto from 'node:crypto';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { db } from '../src/prisma/db';

async function main() {
  const cols = [
    { name: 'Heritage Kente Couture', slug: 'heritage-kente', isDrop: true, isWholesale: true },
    { name: 'Bridal & Ceremonial Gala', slug: 'bridal-ceremonial', isDrop: false, isWholesale: true },
    { name: 'Sovereign Bubu & Kaftan', slug: 'sovereign-bubu-kaftan', isDrop: false, isWholesale: true },
    { name: 'Contemporary Ankara', slug: 'contemporary-ankara', isDrop: true, isWholesale: true },
    { name: 'Executive Menswear', slug: 'executive-menswear', isDrop: false, isWholesale: true },
  ];

  const colMap: Record<string, string> = {};
  for (const c of cols) {
    let found = await db.orm.public.Collection.where({ slug: c.slug }).first();
    if (!found) {
      found = await db.orm.public.Collection.create({ id: crypto.randomUUID(), ...c });
    }
    colMap[c.slug] = found.id;
  }

  const items = [
    {
      collectionId: colMap['heritage-kente'],
      title: 'Asantehemaa 24-Strip Royal Silk Kente Gown',
      slug: 'asantehemaa-royal-silk-kente-gown',
      description: 'Hand-loomed Bonwire gold & indigo silk Kente sculpted with corseted couture boning and dramatic train.',
      archetype: 'BESPOKE_MTO',
      basePriceGHS: new BigNumber('8900.00'),
      basePriceUSD: new BigNumber('665.00'),
    },
    {
      collectionId: colMap['bridal-ceremonial'],
      title: 'Osu Cathedral Hand-Beaded Ivory Bridal Couture',
      slug: 'osu-cathedral-bridal-couture',
      description: 'Custom 15-point anatomical bridal gown adorned with hand-stitched Krobo glass crystals and French Chantilly lace.',
      archetype: 'LUXURY_SERIALIZED',
      basePriceGHS: new BigNumber('16500.00'),
      basePriceUSD: new BigNumber('1240.00'),
    },
    {
      collectionId: colMap['sovereign-bubu-kaftan'],
      title: 'Sovereign Adinkra Silk-Damask Grand Bubu',
      slug: 'sovereign-adinkra-silk-bubu',
      description: 'Flowing ceremonial silk-damask Bubu featuring metallic gold Gye Nyame chest embroidery.',
      archetype: 'RTW_BATCH',
      basePriceGHS: new BigNumber('3100.00'),
      basePriceUSD: new BigNumber('235.00'),
    },
    {
      collectionId: colMap['contemporary-ankara'],
      title: 'Accra Runway Structured Wax-Print Two-Piece',
      slug: 'accra-runway-ankara-two-piece',
      description: 'Architectural peplum jacket and tailored cigarette trousers cut from heavyweight Dutch-wax cotton.',
      archetype: 'RTW_BATCH',
      basePriceGHS: new BigNumber('1850.00'),
      basePriceUSD: new BigNumber('140.00'),
    },
    {
      collectionId: colMap['executive-menswear'],
      title: 'Cantonments Bespoke Three-Piece Senator & Kente Trim Suit',
      slug: 'cantonments-bespoke-senator-suit',
      description: 'Precision-tailored tropical wool-silk Senator kaftan suit finished with handwoven Bonwire Kente lapel trim.',
      archetype: 'BESPOKE_MTO',
      basePriceGHS: new BigNumber('4400.00'),
      basePriceUSD: new BigNumber('330.00'),
    },
  ];

  for (const item of items) {
    const exists = await db.orm.public.Product.where({ slug: item.slug }).first();
    if (!exists) {
      const p = await db.orm.public.Product.create({ id: crypto.randomUUID(), ...item });
      if (item.archetype === 'RTW_BATCH') {
        for (const sz of ['S', 'M', 'L', 'XL']) {
          await db.orm.public.ProductVariant.create({
            id: crypto.randomUUID(),
            productId: p.id,
            sku: `EXACD-${item.slug.slice(0, 8).toUpperCase()}-${sz}`,
            colorName: 'Royal Gold & Noir',
            sizeLabel: sz,
            stockOnHand: 12,
          });
        }
      }
      if (item.archetype === 'LUXURY_SERIALIZED') {
        await db.orm.public.SerializedUnit.create({
          id: crypto.randomUUID(),
          productId: p.id,
          serialNumber: 'EXACD-BRD-26-001/010',
          editionNumber: 1,
          editionTotal: 10,
          sizeLabel: 'Bespoke',
        });
      }
    }
  }

  // Also link existing Agbada to heritage-kente collection
  await db.orm.public.Product.where({ slug: 'bespoke-royal-kente-agbada' }).updateFirst({ collectionId: colMap['heritage-kente'] });
  console.log('All 5 storefront collections and couture pieces seeded!');
}

main().catch((e) => { console.error(e); process.exit(1); });
