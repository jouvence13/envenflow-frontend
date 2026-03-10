import { ShoppingBag } from 'lucide-react';
import SectionHeader from '../ui/SectionHeader';
import ProductCard from '../ui/ProductCard';

export default function ShopSection({ products, language, t }) {
  return (
    <section className="section-wrapper py-16 md:py-20">
      <SectionHeader
        icon={ShoppingBag}
        title={t.shopSection.title}
        subtitle={t.shopSection.subtitle}
        cta={t.shopSection.cta}
      />

      <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            language={language}
            addToCartLabel={t.labels.addToCart}
          />
        ))}
      </div>
    </section>
  );
}
