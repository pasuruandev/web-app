import { S3Client } from 'bun';

const s3Client =
  process.env.AWS_BUCKET &&
  process.env.AWS_ACCESS_KEY_ID &&
  process.env.AWS_SECRET_ACCESS_KEY
    ? new S3Client({
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        region: process.env.AWS_DEFAULT_REGION || 'us-east-1',
        endpoint: process.env.AWS_ENDPOINT,
        bucket: process.env.AWS_BUCKET,
      })
    : null;

export function isS3Configured(): boolean {
  return s3Client !== null;
}

/**
 * Extracts the S3 object key for a given folder prefix (e.g. "avatars") from
 * either a bare key ("avatars/...") or a full URL ("https://.../avatars/...").
 */
export function extractS3Key(
  raw: string | null | undefined,
  prefix: string,
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith(`${prefix}/`)) {
    return trimmed;
  }

  const marker = `/${prefix}/`;
  const idx = trimmed.indexOf(marker);
  if (idx !== -1) {
    return `${prefix}/${trimmed.slice(idx + marker.length)}`;
  }

  return null;
}

/**
 * Presigns an S3 object key/URL for a given folder prefix. External URLs (such
 * as Google OAuth avatars) are returned unchanged.
 */
export function resolveS3Url(
  raw: string | null | undefined,
  prefix: string,
  expiresIn = 900,
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const key = extractS3Key(trimmed, prefix);
  if (key && s3Client) {
    return s3Client.presign(key, { expiresIn });
  }
  return trimmed;
}

export function resolveAvatarUrl(
  raw: string | null | undefined,
): string | null {
  return resolveS3Url(raw, 'avatars', 3600);
}

export async function uploadToS3(
  key: string,
  data: ArrayBuffer | Uint8Array | Blob,
  contentType: string,
): Promise<void> {
  if (!s3Client) {
    throw new Error('S3 storage is not configured');
  }
  await s3Client.write(key, data, { type: contentType });
}

export async function deleteFromS3(
  raw: string | null | undefined,
  prefix: string,
): Promise<void> {
  if (!s3Client) return;
  const key = extractS3Key(raw, prefix);
  if (!key) return;
  await s3Client.delete(key);
}
