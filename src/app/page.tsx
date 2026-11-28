import type { Metadata } from 'next';
import HomePageClient from './HomePageClient';
import JsonLd from '@/components/JsonLd';
import { storesSchema } from '@/lib/schema';
import Link from 'next/link';
import productsData from '@/data/products.json';

// Best-selling models, linked from the homepage so search engines find and prioritise them.
const POPULAR_IDS = [
  'epson-ecotank-l3250', 'epson-ecotank-l3210', 'epson-ecotank-l5290', 'epson-ecotank-l6290',
  'epson-ecotank-l15150', 'epson-ecotank-l8050', 'epson-ecotank-m2140', 'canon-pixma-g3430',
  'canon-pixma-g2430', 'canon-imagerunner-2425', 'canon-imagerunner-2630i', 'canon-i-sensys-mf655cdw',
  'epson-surecolor-sc-t5100', 'epson-eb-x49', 'epson-eb-fh52', 'epson-workforce-ds-1630',
  'canon-canoscan-lide-400', 'canon-eos-r50-v', 'canon-eos-r8', 'canon-eos-r100',
];

// The homepage UI is a client component, so its metadata lives here.
// Title/description come from the root layout defaults; only the canonical is set per page.
export const metadata: Metadata = {
  alternates: { canonical: 'https://www.viabtech.com/' },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={storesSchema()} />
      <HomePageClient />
      <section className="bg-white border-t border-gray-100" aria-labelledby="popular-models">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h2 id="popular-models" className="text-lg font-bold text-text-primary mb-4">
            Popular printers, scanners, projectors and cameras in Dar es Salaam
          </h2>
          <ul className="columns-1 sm:columns-2 lg:columns-4 gap-6 text-sm">
            {POPULAR_IDS.map((id) => productsData.find((p) => p.id === id))
              .filter((p): p is (typeof productsData)[number] => Boolean(p))
              .map((p) => (
                <li key={p.id} className="break-inside-avoid py-1">
                  <Link href={`/products/${p.id}`} className="text-text-secondary hover:text-primary">{p.name}</Link>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </>
  );
}
