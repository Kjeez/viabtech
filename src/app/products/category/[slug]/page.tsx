import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import CategoryContent from './CategoryContent';
import { categories, categoryBySlug, brandList } from '@/data/categories';
import productsData from '@/data/products.json';
import JsonLd from '@/components/JsonLd';
import { breadcrumbSchema, collectionSchema } from '@/lib/schema';

const SITE_URL = 'https://www.viabtech.com';

// Only categories that exist in products.json are valid; anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const cat = categoryBySlug[slug];
  if (!cat) return {};
  const url = `${SITE_URL}/products/category/${cat.slug}`;
  const brands = brandList(cat.brands);
  const title = `${cat.plural} in Tanzania – ${brands} | Viabtech`;
  const description = `${cat.description} ${cat.count} models available at our Dar es Salaam showrooms.`.slice(0, 300);
  return {
    // absolute: the brand is already in the title, skip the "| Viabtech" template
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', siteName: 'Viabtech', locale: 'en_TZ' },
  };
}

export default async function CategoryPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const cat = categoryBySlug[slug];
  if (!cat) notFound();

  const products = productsData.filter((p) => p.category === cat.name);
  const ld = [
    collectionSchema({
      path: `/products/category/${cat.slug}`,
      name: `${cat.plural} in Tanzania`,
      description: cat.description,
      items: products.map((p) => ({ id: p.id, name: p.name })),
    }),
    breadcrumbSchema([
      ['Products', '/products'],
      [cat.plural, `/products/category/${cat.slug}`],
    ]),
  ];

  return (
    <>
      <JsonLd data={ld} />
      <CategoryContent slug={slug} />
      {/* Plain links to every product in the category, in the server HTML, so search engines can
          reach all of them (the grid above loads 24 at a time as you scroll). */}
      {products.length > 24 && (
        <section className="bg-white border-t border-gray-100" aria-labelledby="all-models">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
            <h2 id="all-models" className="text-lg font-bold text-text-primary mb-4">
              All {products.length} {cat.plural.toLowerCase()} ({'A–Z'})
            </h2>
            <ul className="columns-1 sm:columns-2 lg:columns-3 gap-6 text-sm">
              {[...products].sort((a, b) => a.name.localeCompare(b.name)).map((p) => (
                <li key={p.id} className="break-inside-avoid py-1">
                  <Link href={`/products/${p.id}`} className="text-text-secondary hover:text-primary">{p.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
