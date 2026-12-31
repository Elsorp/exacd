import 'dotenv/config';
import * as crypto from 'node:crypto';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { db } from '../src/prisma/db';

async function main() {
  console.log('Seeding EX-ACD Academy Cohorts & Ghana Collective Shops...');

  const extraCourses = [
    {
      code: 'EXACD-EDU-102',
      title: 'Bonwire Handloom Kente & Natural Indigo Dyeing',
      level: 'INTERMEDIATE',
      durationWeeks: 8,
      tuitionGHS: new BigNumber('3400.00'),
      tuitionUSD: new BigNumber('255.00'),
      instructorName: 'Opoku Ware-Boakye (Master Weaver)',
      syllabusSummary: 'Traditional double-heddle loom setup, 24-strip Adwinasa & Fatima patterns, and organic kola/indigo vat dyeing.',
    },
    {
      code: 'EXACD-EDU-103',
      title: 'Goodyear-Welted Calfskin Footwear & Luxury Bags',
      level: 'BEGINNER',
      durationWeeks: 10,
      tuitionGHS: new BigNumber('4100.00'),
      tuitionUSD: new BigNumber('310.00'),
      instructorName: 'Osu Leather Guild Faculty',
      syllabusSummary: 'Lasting, hand-stitching calfskin penny loafers, brass hardware mounting, and structured evening bags.',
    },
  ];

  for (const c of extraCourses) {
    const exists = await db.orm.public.AcademyCourse.where({ code: c.code }).first();
    if (!exists) {
      const created = await db.orm.public.AcademyCourse.create({ id: crypto.randomUUID(), ...c });
      await db.orm.public.AcademyCohort.create({
        id: crypto.randomUUID(),
        courseId: created.id,
        name: '2027 Q1 Accra Campus Intake',
        instructorName: c.instructorName,
        startDate: new Date('2027-02-15T09:00:00Z'),
        endDate: new Date('2027-04-30T17:00:00Z'),
        maxCapacity: 15,
        status: 'OPEN',
      });
    }
  }

  const shops = [
    {
      shopName: 'Adwinasa Royal Looms',
      ownerName: 'Nana Kwaku Boateng',
      location: 'Bonwire, Ashanti Region',
      phone: '0551002645',
      category: 'Handwoven Kente & Textiles',
      productTitle: '24-Strip Handwoven Silk Kente Ceremonial Cloth',
      priceGHS: new BigNumber('3200.00'),
      priceUSD: new BigNumber('240.00'),
      description: 'Authentic 24-strip pure silk Kente woven on traditional Bonwire double-heddle looms with gold metallic weft.',
      approved: true,
    },
    {
      shopName: 'Krobo Heritage Bead & Brass Guild',
      ownerName: 'Akosua Tetteh-fio',
      location: 'Odumase-Krobo, Eastern Region',
      phone: '0506355446',
      category: 'Artisan Jewelry & Accessories',
      productTitle: 'Recycled Powder-Glass & Lost-Wax Ashanti Brass Collar',
      priceGHS: new BigNumber('680.00'),
      priceUSD: new BigNumber('52.00'),
      description: 'Hand-cast recycled glass beads paired with traditional Ashanti lost-wax brass medallions.',
      approved: true,
    },
    {
      shopName: 'Tamale Smock & Indigo Collective',
      ownerName: 'Alhassan Sulemana',
      location: 'Tamale, Northern Region',
      phone: '0551002645',
      category: 'Northern Fugu & Batakari',
      productTitle: 'Hand-Spun Strip-Woven Northern Batakari Tunic',
      priceGHS: new BigNumber('1150.00'),
      priceUSD: new BigNumber('88.00'),
      description: 'Heavyweight hand-loomed cotton strip tunic dyed in natural fermented indigo vats in Tamale.',
      approved: true,
    },
  ];

  for (const s of shops) {
    const exists = await db.orm.public.VendorListing.where({ productTitle: s.productTitle }).first();
    if (!exists) {
      await db.orm.public.VendorListing.create({ id: crypto.randomUUID(), ...s });
    }
  }

  console.log('Storefront Academy courses & Ghana Collective shops seeded!');
}

main().catch((e) => { console.error(e); process.exit(1); });
