import data from './holiday-bundles.json';

export const holidayBundles = data.bundles;
export const holidayBookTitles: Readonly<Record<string, string>> = data.titles;
export type HolidayBundle = (typeof holidayBundles)[number];

export function holidayBundleAvailable(bundle: HolidayBundle, now = Date.now()) {
  const wave = bundle.category === 'gift' ? data.waves.gift
    : bundle.category === 'new-year' ? data.waves.newYear : null;
  return !wave || (now >= Date.parse(wave.startsAt) && now < Date.parse(wave.endsBefore));
}
