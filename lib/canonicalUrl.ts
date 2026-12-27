/** Strip marketing query keys so canonical URLs never keep utm_* duplicates. */
export function stripTrackingParams(input: string | URL): string {
  const url = typeof input === 'string' ? new URL(input, 'https://books.apexflowlabs.com') : new URL(input.toString());
  const kept = new URLSearchParams();
  for (const [key, value] of url.searchParams.entries()) {
    if (key.toLowerCase().startsWith('utm_')) continue;
    kept.append(key, value);
  }
  url.search = kept.toString();
  url.hash = '';
  return url.toString().replace(/\/$/, url.pathname === '/' ? '/' : '');
}

export function canonicalPath(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(clean, 'https://books.apexflowlabs.com');
  const kept = new URLSearchParams();
  for (const [key, value] of url.searchParams.entries()) {
    if (key.toLowerCase().startsWith('utm_')) continue;
    kept.append(key, value);
  }
  const search = kept.toString();
  return url.pathname + (search ? `?${search}` : '');
}

export function hasTrackingParams(searchParams: URLSearchParams): boolean {
  for (const key of searchParams.keys()) {
    if (key.toLowerCase().startsWith('utm_')) return true;
  }
  return false;
}
