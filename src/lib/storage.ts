import { supabase } from './supabase';
import { UserFacingError } from './errors';
import { ACCEPTED_IMAGE_TYPES, BOOK_IMAGE_BUCKET, MAX_IMAGE_BYTES } from './constants';

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return 'Please choose a JPEG, PNG, WebP, or GIF image.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `That image is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). The maximum is 5 MB.`;
  }
  return null;
}

function extensionFor(file: File): string {
  const fromName = file.name.split('.').pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  return file.type.split('/')[1] ?? 'jpg';
}

export async function uploadBookImage(file: File, sellerId: string): Promise<string> {
  const invalid = validateImageFile(file);
  if (invalid) throw new UserFacingError(invalid);

  const path = `${sellerId}/${crypto.randomUUID()}.${extensionFor(file)}`;

  const { error } = await supabase.storage
    .from(BOOK_IMAGE_BUCKET)
    .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type });

  if (error) throw error;

  const { data } = supabase.storage.from(BOOK_IMAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
