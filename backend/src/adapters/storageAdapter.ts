import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import fs from 'node:fs';
import path from 'node:path';
import { AppConfig } from '../config';

export class StorageAdapter {
  private s3: S3Client | null = null;
  private localUploadDir: string;

  constructor(private config: AppConfig) {
    if (config.mode === 'aws') {
      this.s3 = new S3Client({ region: config.awsRegion });
    }
    this.localUploadDir = path.join(process.cwd(), '.local-data', 'uploads');
  }

  async createPresignedUploadUrl(
    s3Key: string,
    mimeType: string,
    fileId: string
  ): Promise<{ uploadUrl: string; mode: 's3' | 'local' }> {
    if (this.s3 && this.config.s3Bucket) {
      const cmd = new PutObjectCommand({
        Bucket: this.config.s3Bucket,
        Key: s3Key,
        ContentType: mimeType,
      });
      const uploadUrl = await getSignedUrl(this.s3, cmd, { expiresIn: 300 });
      return { uploadUrl, mode: 's3' };
    }

    return {
      uploadUrl: `http://localhost:${this.config.port}/api/v1/uploads/local/${fileId}`,
      mode: 'local',
    };
  }

  saveLocalFile(fileId: string, data: Buffer): string {
    if (!fs.existsSync(this.localUploadDir)) {
      fs.mkdirSync(this.localUploadDir, { recursive: true });
    }
    const target = path.join(this.localUploadDir, fileId);
    fs.writeFileSync(target, data);
    return target;
  }

  async readFileBuffer(s3Key: string, fileId: string): Promise<Buffer | null> {
    if (this.s3 && this.config.s3Bucket) {
      try {
        const res = await this.s3.send(
          new GetObjectCommand({ Bucket: this.config.s3Bucket, Key: s3Key })
        );
        if (!res.Body) return null;
        const chunks: Uint8Array[] = [];
        for await (const chunk of res.Body as AsyncIterable<Uint8Array>) {
          chunks.push(chunk);
        }
        return Buffer.concat(chunks);
      } catch {
        return null;
      }
    }

    const target = path.join(this.localUploadDir, fileId);
    if (fs.existsSync(target)) {
      return fs.readFileSync(target);
    }
    return null;
  }
}
