import 'dotenv/config';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { db } from '../src/prisma/db';

async function main() {
  console.log('Seeding Exotic-Africa Clothing Design (Ex-ACD) database...');

  // 1. Seed Super Admin & Master Tailor (skip if already inserted)
  const existingAdmin = await db.orm.public.User.where({ email: 'admin@ex-acd.com' }).first();
  if (!existingAdmin) {
    await db.orm.public.User.create({
      email: 'admin@ex-acd.com',
      phone: '+233200000001',
      passwordHash: 'hashed_password_placeholder',
      fullName: 'Ex-ACD Creative Director',
      role: 'SUPER_ADMIN',
      preferredCurrency: 'GHS',
    });
  }

  const existingTailor = await db.orm.public.User.where({ email: 'atelier@ex-acd.com' }).first();
  if (!existingTailor) {
    await db.orm.public.User.create({
      email: 'atelier@ex-acd.com',
      phone: '+233200000002',
      passwordHash: 'hashed_password_placeholder',
      fullName: 'Master Tailor Kwame',
      role: 'MASTER_TAILOR',
      preferredCurrency: 'GHS',
    });
  }
  const existingMaterial = await db.orm.public.RawMaterial.where({ code: 'FAB-KENTE-ROY-01' }).first();
  if (existingMaterial) {
    console.log('Database already seeded! Skipping duplicate inserts.');
    return;
  }


  // 2. Seed Raw Materials (Bonwire Kente & Calfskin Leather)
  const kenteBolt = await db.orm.public.RawMaterial.create({
    code: 'FAB-KENTE-ROY-01',
    name: 'Handwoven Bonwire Royal Silk Kente',
    type: 'FABRIC_BOLT',
    unitOfMeasure: 'YARDS',
    quantityOnHand: new BigNumber('45.00'),
    reorderLevel: new BigNumber('10.00'),
    costPerUnitGHS: new BigNumber('350.00'),
  });

  const leatherHide = await db.orm.public.RawMaterial.create({
    code: 'LTH-CALF-BLK-01',
    name: 'Full-Grain Black Calfskin Leather',
    type: 'LEATHER_HIDE',
    unitOfMeasure: 'SQ_FT',
    quantityOnHand: new BigNumber('120.00'),
    reorderLevel: new BigNumber('25.00'),
    costPerUnitGHS: new BigNumber('95.00'),
  });

  // 3. Seed Collection
  const collection = await db.orm.public.Collection.create({
    name: 'Accra Heritage & Street 2026',
    slug: 'accra-heritage-2026',
    isDrop: true,
    isWholesale: true,
  });

  // 4. Seed All 4 Fashion Divisions

  // Division 1: Ready-to-Wear / Streetwear
  const hoodie = await db.orm.public.Product.create({
    collectionId: collection.id,
    title: 'Ex-ACD Heavyweight Adinkra Hoodie',
    slug: 'exacd-oversized-adinkra-hoodie',
    description: '480gsm organic cotton streetwear hoodie with embroidered Adinkra motif.',
    archetype: 'RTW_BATCH',
    basePriceGHS: new BigNumber('850.00'),
    basePriceUSD: new BigNumber('65.00'),
    wholesalePriceUSD: new BigNumber('35.00'),
    moqWholesale: 10,
  });

  await db.orm.public.ProductVariant.create({
    productId: hoodie.id,
    sku: 'EXACD-RTW-HOOD-BLK-M',
    colorName: 'Obsidian Black',
    colorHex: '#0A0A0A',
    sizeLabel: 'M',
    stockOnHand: 25,
  });
  await db.orm.public.ProductVariant.create({
    productId: hoodie.id,
    sku: 'EXACD-RTW-HOOD-BLK-L',
    colorName: 'Obsidian Black',
    colorHex: '#0A0A0A',
    sizeLabel: 'L',
    stockOnHand: 30,
  });
  await db.orm.public.ProductVariant.create({
    productId: hoodie.id,
    sku: 'EXACD-RTW-HOOD-BLK-XL',
    colorName: 'Obsidian Black',
    colorHex: '#0A0A0A',
    sizeLabel: 'XL',
    stockOnHand: 15,
  });

  // Division 2: Bespoke / Made-to-Measure
  const agbada = await db.orm.public.Product.create({
    collectionId: collection.id,
    title: 'Bespoke Three-Piece Royal Kente Agbada',
    slug: 'bespoke-royal-kente-agbada',
    description: 'Custom-tailored ceremonial Agbada crafted to your 15-point measurements.',
    archetype: 'BESPOKE_MTO',
    basePriceGHS: new BigNumber('6500.00'),
    basePriceUSD: new BigNumber('480.00'),
  });

  await db.orm.public.BillOfMaterial.create({
    productId: agbada.id,
    rawMaterialId: kenteBolt.id,
    quantityRequired: new BigNumber('6.50'),
    isOptionalSwatch: true,
  });

  // Division 3: Luxury / Designer (Serialized)
  const trench = await db.orm.public.Product.create({
    collectionId: collection.id,
    title: 'Gold Coast Silk-Lined Runway Trench',
    slug: 'gold-coast-runway-trench',
    description: 'Limited edition numbered runway coat with hand-stitched brass hardware.',
    archetype: 'LUXURY_SERIALIZED',
    basePriceGHS: new BigNumber('14500.00'),
    basePriceUSD: new BigNumber('1100.00'),
  });

  await db.orm.public.SerializedUnit.create({
    productId: trench.id,
    serialNumber: 'EXACD-LUX-26-001/020',
    editionNumber: 1,
    editionTotal: 20,
    sizeLabel: 'M',
  });
  await db.orm.public.SerializedUnit.create({
    productId: trench.id,
    serialNumber: 'EXACD-LUX-26-002/020',
    editionNumber: 2,
    editionTotal: 20,
    sizeLabel: 'L',
  });

  // Division 4: Accessories / Footwear
  const loafers = await db.orm.public.Product.create({
    collectionId: collection.id,
    title: 'Osu Handcrafted Penny Loafers',
    slug: 'osu-handcrafted-leather-loafers',
    description: 'Goodyear-welted calfskin loafers handcrafted in Accra with optional monogramming.',
    archetype: 'ACCESSORY_FOOTWEAR',
    basePriceGHS: new BigNumber('2400.00'),
    basePriceUSD: new BigNumber('185.00'),
  });

  await db.orm.public.ProductVariant.create({
    productId: loafers.id,
    sku: 'EXACD-FTW-LOAF-BLK-42',
    colorName: 'Onyx',
    sizeLabel: 'EU 42',
    widthLabel: 'Standard',
    stockOnHand: 8,
  });
  await db.orm.public.ProductVariant.create({
    productId: loafers.id,
    sku: 'EXACD-FTW-LOAF-BLK-43',
    colorName: 'Onyx',
    sizeLabel: 'EU 43',
    widthLabel: 'Standard',
    stockOnHand: 12,
  });

  await db.orm.public.BillOfMaterial.create({
    productId: loafers.id,
    rawMaterialId: leatherHide.id,
    quantityRequired: new BigNumber('3.20'),
    isOptionalSwatch: false,
  });

  console.log('Ex-ACD database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });

