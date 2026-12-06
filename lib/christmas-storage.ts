import { createClient } from '@supabase/supabase-js';

const bucketName = 'publishing-christmas-2026';

function storageBucket() {
  const url = process.env.XMAS_STORAGE_SUPABASE_URL;
  const key = process.env.XMAS_STORAGE_SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage.from(bucketName);
}

export async function christmasFiles(): Promise<Set<string> | null> {
  const bucket = storageBucket();
  if (!bucket) return null;
  const files = new Set<string>();
  const pageSize = 1000;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await bucket.list('books', {
      limit: pageSize,
      offset,
      sortBy: { column: 'name', order: 'asc' },
    });
    if (error || !data) throw new Error('Christmas storage listing failed');
    for (const file of data) {
      if (file.id) files.add(file.name);
    }
    if (data.length < pageSize) return files;
  }
}

export async function signChristmasFile(filename: string) {
  const bucket = storageBucket();
  if (!bucket) throw new Error('Christmas storage is unavailable');
  const { data, error } = await bucket.createSignedUrl('books/' + filename, 300, { download: true });
  if (error || !data) throw new Error('Christmas file could not be signed');
  return data.signedUrl;
}
