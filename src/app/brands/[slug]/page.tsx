import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import brandsData from '@/data/brands.json';
import productsData from '@/data/products.json';
import BrandContent from './BrandContent';
import JsonLd from '@/components/JsonLd';
import { breadcrumbSchema, collectionSchema } from '@/lib/schema';
import Link from 'next/link';

const SITE_URL = 'https://www.viabtech.com';

// Viabtech is the authorized reseller and service center for these brands (see public/llms.txt).
// Other brands are sold as a partner/reseller, so their titles don't claim authorization.
const AUTHORIZED_BRANDS = ['canon', 'epson'];

// Unknown brand slugs return a real 404 instead of an empty 200 page.
export const dynamicParams = false;

export function generateStaticParams() {
  return brandsData.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const brandData = brandsData.find((b) => b.slug === slug);
  if (!brandData) return {};
  const url = `${SITE_URL}/brands/${brandData.slug}`;
  const count = productsData.filter((p) => p.brand === brandData.name).length;
  const authorized = AUTHORIZED_BRANDS.includes(brandData.slug);
  const title = authorized
    ? `Authorized ${brandData.name} Dealer in Tanzania | Viabtech`
    : `${brandData.name} in Tanzania – Shop at Viabtech, Dar es Salaam`;
  const description = `${authorized ? `Authorized ${brandData.name} dealer and service center` : `Genuine ${brandData.name} products`} in Dar es Salaam${count ? ` — ${count} genuine models` : ''} with warranty and delivery across Tanzania. ${brandData.description}`.slice(0, 300);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', siteName: 'Viabtech', locale: 'en_TZ' },
  };
}

export default async function BrandSlugPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const brandData = brandsData.find((b) => b.slug === slug);

  if (!brandData) notFound();

  const products = productsData.filter((p) => p.brand === brandData.name);
  const mainProducts = products.filter((p) => !p.isConsumable);
  const ld = [
    collectionSchema({
      path: `/brands/${brandData.slug}`,
      name: `${brandData.name} products in Tanzania`,
      description: brandData.description,
      items: products.map((p) => ({ id: p.id, name: p.name })),
    }),
    breadcrumbSchema([
      ['Brands', '/brands'],
      [brandData.name, `/brands/${brandData.slug}`],
    ]),
  ];

  return (
    <>
      <JsonLd data={ld} />
      <BrandContent brandData={brandData} />
      {/* Plain links to every model in the server HTML, so search engines can reach all of them
          (the grid above loads 24 at a time as you scroll). */}
      <section className="bg-white border-t border-gray-100" aria-labelledby="all-brand-models">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h2 id="all-brand-models" className="text-lg font-bold text-text-primary mb-2">
            All {mainProducts.length} {brandData.name} models at Viabtech ({'A–Z'})
          </h2>
          <p className="text-sm text-text-secondary mb-4 max-w-3xl">
            {AUTHORIZED_BRANDS.includes(brandData.slug)
              ? `Viabtech is the authorized ${brandData.name} dealer and service center in Dar es Salaam, on Bibi Titi Mohamed Road. Every ${brandData.name} product comes with genuine warranty, and our technicians repair and maintain ${brandData.name} equipment. Message us on WhatsApp for today's price and stock.`
              : `Viabtech sells genuine ${brandData.name} products from our showrooms on Bibi Titi Mohamed Road, Dar es Salaam, with delivery across Tanzania. Message us on WhatsApp for today's price and stock.`}
          </p>
          <ul className="columns-1 sm:columns-2 lg:columns-3 gap-6 text-sm">
            {[...mainProducts].sort((a, b) => a.name.localeCompare(b.name)).map((p) => (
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
