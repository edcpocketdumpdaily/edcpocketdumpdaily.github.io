import type { Product } from "@/lib/catalog.ts";
import { AmazonButton } from "@/components/AmazonButton.tsx";
import { ProductImage } from "@/components/ProductImage.tsx";
import { Badge } from "@/components/ui/badge.tsx";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0)_28%),#1b2128] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_16px_36px_rgba(0,0,0,0.28)]">
      <div className="relative aspect-[16/9] bg-[radial-gradient(circle_at_50%_42%,rgba(224,161,90,0.14),transparent_60%),linear-gradient(180deg,#24303a,#14191f)]">
        <ProductImage src={product.image} category={product.category} />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary">{product.category}</Badge>
          {product.featured ? (
            <Badge variant="featured">Featured in video</Badge>
          ) : null}
        </div>
        <h2 className="text-[17px] leading-tight font-semibold tracking-tight text-balance sm:text-lg">
          {product.name}
        </h2>
        <p className="text-[15px] leading-relaxed text-[#d9d2c6]">
          {product.description}
        </p>
        <div className="mt-auto pt-1.5">
          <AmazonButton href={product.amazonUrl} productName={product.name} />
        </div>
      </div>
    </article>
  );
}
