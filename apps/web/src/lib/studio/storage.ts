import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import path from 'path';
import fs from 'fs';

export async function uploadStudioAsset(
  buffer: Buffer,
  fileName: string,
  contentType: string
): Promise<string> {
  const bucket = process.env.S3_BUCKET;
  const endpoint = process.env.S3_ENDPOINT;
  const publicBase = process.env.S3_PUBLIC_URL;

  if (bucket && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY) {
    const client = new S3Client({
      region: process.env.S3_REGION || 'auto',
      endpoint: endpoint || undefined,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
      },
    });

    const key = `studio/${Date.now()}-${fileName}`;
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      })
    );

    if (publicBase) {
      return `${publicBase.replace(/\/$/, '')}/${key}`;
    }
    return `https://${bucket}about:sanitized{key}`;
  }

  // On Vercel read-only filesystem, return data URL so fal.ai & Fashn can process it directly
  if (process.env.VERCEL) {
    return `data:${contentType};base64,${buffer.toString('base64')}`;
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'studio');
  fs.mkdirSync(uploadDir, { recursive: true });
  const localName = `${Date.now()}-${fileName}`;
  fs.writeFileSync(path.join(uploadDir, localName), buffer);
  return `/uploads/studio/${localName}`;
}
