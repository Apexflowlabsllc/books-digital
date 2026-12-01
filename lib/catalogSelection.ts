export type CatalogSelection = {
  q: string;
  series: string;
  wave: string;
  format: string;
  voice: string;
};

export const DEFAULT_SELECTION: CatalogSelection = { q: '', series: 'all', wave: 'all', format: 'all', voice: 'all' };

export function catalogSelection(values: URLSearchParams, series: readonly string[]): CatalogSelection {
  function option(name: string, allowed: readonly string[]) {
    const value = values.get(name) ?? '';
    return allowed.includes(value) ? value : 'all';
  }

  return {
    q: (values.get('q') ?? '').slice(0, 160),
    series: option('series', series),
    wave: option('wave', ['1', '2', '3', '4']),
    format: option('format', ['ebook', 'paperback', 'hardcover', 'audiobook']),
    voice: option('voice', ['low', 'medium', 'high']),
  };
}
