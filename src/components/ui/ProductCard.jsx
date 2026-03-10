import { ShoppingCart, Tag } from 'lucide-react';
import Button from './Button';

export default function ProductCard({ product, language, addToCartLabel }) {
  return (
    <article className="group surface-card border-white/5 light:border-slate-200/45 flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-premium">
      <div className="relative h-52 overflow-hidden">
        <img
          src={product.image}
          alt={product.title[language]}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute left-3 top-3 rounded-full border border-pink-300/40 bg-pink-500/25 px-3 py-1 text-xs font-semibold text-pink-100">
          {product.discount}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex min-h-[2.25rem] flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full border border-cyan-300/30 bg-cyan-500/15 px-3 py-1 text-cyan-200 light:text-cyan-700">
            {product.category[language]}
          </span>
          <span className="rounded-full border border-emerald-300/30 bg-emerald-500/15 px-3 py-1 text-emerald-200 light:text-emerald-700">
            {product.type[language]}
          </span>
        </div>

        <h3 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold text-white light:text-slate-900">
          {product.title[language]}
        </h3>

        <div className="flex items-end gap-2">
          <span className="text-sm text-slate-400 line-through">{product.oldPrice}</span>
          <span className="text-lg font-bold text-brand-200 light:text-brand-700">{product.newPrice}</span>
        </div>

        <Button variant="secondary" size="sm" className="mt-auto w-full">
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          {addToCartLabel}
          <Tag className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </article>
  );
}
