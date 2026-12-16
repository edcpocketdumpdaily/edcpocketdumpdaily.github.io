import { Heart } from "lucide-react";
import type { Product } from "@/lib/catalog.ts";
import { AmazonButton } from "@/components/AmazonButton.tsx";
import { ProductImage } from "@/components/ProductImage.tsx";
import { Badge } from "@/components/ui/badge.tsx";

export function ProductCard({
  product,
  showHeart = false,
  saved = false,
  onToggle,
  onTrack,
}: {
  product: Product;
  showHeart?: boolean;
  saved?: boolean;
  onToggle?: () => void;
  onTrack?: () => void;
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.045),rgba(255,255,255,0)_28%),#1b2128] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_16px_36px_rgba(0,0,0,0.28)]">
      <div className="relative aspect-[4/3] bg-[#e7e2d8]">
        <ProductImage imageUrl={product.imageUrl} name={product.name} />
        {showHeart ? (
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? `Remove ${product.name} from My gear` : `Save ${product.name}`}
            className={
              saved
                ? "absolute top-2 right-2 inline-flex size-11 items-center justify-center rounded-full bg-[#e0a15a] text-[#1a120c] shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
                : "absolute top-2 right-2 inline-flex size-11 items-center justify-center rounded-full bg-[#101317]/80 text-[#f4efe8] shadow-md outline-none hover:bg-[#101317] focus-visible:ring-2 focus-visible:ring-ring"
            }
            onClick={onToggle}
          >
            <Heart aria-hidden="true" className="size-5" fill={saved ? "currentColor" : "none"} />
          </button>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary">{product.category}</Badge>
        </div>
        <h2 className="text-[17px] leading-tight font-semibold tracking-tight text-balance sm:text-lg">
          {product.name}
        </h2>
        <p className="text-[15px] leading-relaxed text-[#d9d2c6]">
          {product.description}
        </p>
        <div className="mt-auto pt-1.5">
          <AmazonButton
            href={product.amazonUrl}
            productName={product.name}
            onTrack={onTrack}
          />
        </div>
      </div>
    </article>
  );
}
