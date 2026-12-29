import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { PrismaService } from '../prisma/prisma.service.js';

const MEDIA_FILE = path.resolve(process.cwd(), 'lookbook-media.json');

const DEFAULT_LOOKBOOK: Record<string, string> = {
  RTW_BATCH: 'https://unsplash.com',
  BESPOKE_MTO: 'https://unsplash.com',
  LUXURY_SERIALIZED: 'https://unsplash.com',
  ACCESSORY_FOOTWEAR: 'https://unsplash.com',
};

export function readLookbookMedia(): Record<string, string> {
  try {
    if (fs.existsSync(MEDIA_FILE)) return JSON.parse(fs.readFileSync(MEDIA_FILE, 'utf8'));
  } catch {}
  return {};
}

export function saveLookbookImage(productId: string, imageUrl: string) {
  if (!imageUrl?.trim()) return;
  const current = readLookbookMedia();
  current[productId] = imageUrl.trim();
  fs.writeFileSync(MEDIA_FILE, JSON.stringify(current, null, 2), 'utf8');
}

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async getAllProducts() {
    const products = await this.prisma.db.orm.public.Product.all();
    const variants = await this.prisma.db.orm.public.ProductVariant.all();
    const serializedUnits = await this.prisma.db.orm.public.SerializedUnit.all();
    const bomItems = await this.prisma.db.orm.public.BillOfMaterial.all();
    const rawMaterials = await this.prisma.db.orm.public.RawMaterial.all();
    const collections = await this.prisma.db.orm.public.Collection.all();
    const mediaMap = readLookbookMedia();

    return products.map((product) => ({
      ...product,
      imageUrl: mediaMap[product.id] || product.techPackUrl || DEFAULT_LOOKBOOK[product.archetype] || DEFAULT_LOOKBOOK.RTW_BATCH,
      collection: collections.find((col) => col.id === product.collectionId) ?? null,
      variants: variants.filter((v) => v.productId === product.id),
      serializedUnits: serializedUnits.filter((u) => u.productId === product.id),
      bom: bomItems
        .filter((b) => b.productId === product.id)
        .map((b) => ({
          ...b,
          material: rawMaterials.find((m) => m.id === b.rawMaterialId) ?? null,
        })),
    }));
  }

  async getRawMaterials() {
    return this.prisma.db.orm.public.RawMaterial.all();
  }

  async getCertificates() {
    const certs = await this.prisma.db.orm.public.DigitalCertificate.all();
    const units = await this.prisma.db.orm.public.SerializedUnit.all();
    const products = await this.prisma.db.orm.public.Product.all();
    const users = await this.prisma.db.orm.public.User.all();

    return certs.map((c) => {
      const unit = units.find((u) => u.id === c.serializedUnitId) ?? null;
      const product = unit ? products.find((p) => p.id === unit.productId) ?? null : null;
      const owner = users.find((u) => u.id === c.ownerId) ?? null;
      return {
        ...c,
        serialNumber: unit?.serialNumber ?? 'UNKNOWN',
        editionLabel: unit ? `Edition ${unit.editionNumber} of ${unit.editionTotal}` : '',
        productTitle: product?.title ?? 'Ex-ACD Runway Piece',
        ownerName: owner?.fullName ?? 'Private Collector',
      };
    });
  }
}
