import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { Roles } from '../auth/roles.guard.js';
import { Body, Controller, Get, Post } from '@nestjs/common';
import { BigNumber } from '@prisma/orm-postgres/runtime';
import { CatalogService, saveLookbookImage } from './catalog.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('catalog')
export class CatalogController {
  constructor(
    private readonly catalogService: CatalogService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('products')
  getProducts() {
    return this.catalogService.getAllProducts();
  }

  @Get('materials')
  getMaterials() {
    return this.catalogService.getRawMaterials();
  }

  @Get('certificates')
  getCertificates() {
    return this.catalogService.getCertificates();
  }

  @Roles('SUPER_ADMIN', 'INVENTORY_MANAGER')
  @Post('products')
  async createProduct(@Body() body: any) {
    const slug = `${body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const product = await this.prisma.db.orm.public.Product.create({ id: crypto.randomUUID(),
      title: body.title,
      slug,
      description: body.description || 'Exotic-Africa Clothing Design Piece',
      archetype: body.archetype,
      basePriceGHS: new BigNumber(String(body.basePriceGHS)),
      basePriceUSD: new BigNumber(String(body.basePriceUSD)),
      wholesalePriceUSD: body.wholesalePriceUSD ? new BigNumber(String(body.wholesalePriceUSD)) : null,
      moqWholesale: Number(body.moqWholesale || 1),
    });

    if (body.archetype === 'RTW_BATCH' || body.archetype === 'ACCESSORY_FOOTWEAR') {
      const sizes = (body.sizes || 'M,L,XL').split(',').map((s: string) => s.trim()).filter(Boolean);
      for (const sz of sizes) {
        await this.prisma.db.orm.public.ProductVariant.create({ id: crypto.randomUUID(),
          productId: product.id,
          sku: `EXACD-${slug.slice(0, 8).toUpperCase()}-${sz.toUpperCase()}`,
          colorName: body.colorName || 'Signature Black',
          sizeLabel: sz,
          stockOnHand: Number(body.initialStock || 10),
        });
      }
    } else if (body.archetype === 'LUXURY_SERIALIZED') {
      const count = Math.min(20, Math.max(1, Number(body.editionTotal || 5)));
      for (let i = 1; i <= count; i++) {
        await this.prisma.db.orm.public.SerializedUnit.create({ id: crypto.randomUUID(),
          productId: product.id,
          serialNumber: `EXACD-LUX-${Date.now().toString().slice(-3)}-${String(i).padStart(3, '0')}/${String(count).padStart(3, '0')}`,
          editionNumber: i,
          editionTotal: count,
          sizeLabel: 'M',
        });
      }
    }

    if (Array.isArray(body.bomItems)) {
      for (const bom of body.bomItems) {
        if (bom.rawMaterialId && Number(bom.quantityRequired) > 0) {
          await this.prisma.db.orm.public.BillOfMaterial.create({ id: crypto.randomUUID(),
            productId: product.id,
            rawMaterialId: bom.rawMaterialId,
            quantityRequired: new BigNumber(String(bom.quantityRequired)),
            isOptionalSwatch: Boolean(bom.isOptionalSwatch),
          });
        }
      }
    }

    if (body.imageUrl) { saveLookbookImage(product.id, body.imageUrl); }
    return product;
  }

  @Roles('SUPER_ADMIN', 'INVENTORY_MANAGER', 'MASTER_TAILOR')
  @Post('materials')
  createMaterial(@Body() body: any) {
    return this.prisma.db.orm.public.RawMaterial.create({ id: crypto.randomUUID(),
      code: body.code || `MAT-${Date.now().toString().slice(-5)}`,
      name: body.name,
      _type: body.type || 'FABRIC_BOLT',
      unitOfMeasure: body.unitOfMeasure || 'YARDS',
      quantityOnHand: new BigNumber(String(body.quantityOnHand)),
      reorderLevel: new BigNumber(String(body.reorderLevel || 10)),
      costPerUnitGHS: new BigNumber(String(body.costPerUnitGHS)),
    });
  }
  @Roles('SUPER_ADMIN', 'INVENTORY_MANAGER')
  @Post('upload')
  uploadLookbookFile(@Body() body: { fileName: string; dataUrl: string }) {
    const m = /^data:image\/(png|jpe?g|webp);base64,(.+)$/i.exec(body.dataUrl || '');
    if (!m) return { error: 'Only PNG, JPG, or WEBP images are supported' };
    const ext = m[1].toLowerCase() === 'jpeg' ? 'jpg' : m[1].toLowerCase();
    const name = 'exacd-' + Date.now() + '.' + ext;
    const dir = path.resolve(process.cwd(), '..', 'web', 'public', 'uploads');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), Buffer.from(m[2], 'base64'));
    return { url: '/uploads/' + name };
  }
}

