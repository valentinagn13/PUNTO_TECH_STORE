// Migas de pan (con datos estructurados para buscadores).
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { SITIO } from '@/lib/formato';

export function Migas({ items }: { items: { nombre: string; href?: string }[] }) {
  const todos = [{ nombre: 'Inicio', href: '/' }, ...items];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: todos.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: m.nombre,
      ...(m.href ? { item: `${SITIO}${m.href}` } : {}),
    })),
  };
  return (
    <nav aria-label="Migas de pan" className="text-sm text-suave">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <ol className="flex flex-wrap items-center gap-1">
        {todos.map((m, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden />}
            {m.href && i < todos.length - 1 ? (
              <Link href={m.href} className="transition hover:text-marca">
                {m.nombre}
              </Link>
            ) : (
              <span aria-current="page" className="line-clamp-1 text-texto">
                {m.nombre}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
