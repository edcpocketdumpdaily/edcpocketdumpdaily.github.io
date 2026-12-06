import { useState } from "react";
import type { Category } from "@/lib/catalog.ts";
import { assetUrl } from "@/lib/site.ts";

type ProductImageProps = {
  src: string;
  category: Category;
};

export function ProductImage({ src, category }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const resolved = assetUrl(src);

  if (!src || failed) {
    return <CategoryArt category={category} />;
  }

  return (
    <img
      src={resolved}
      alt=""
      className="h-full w-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function CategoryArt({ category }: { category: Category }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_42%,rgba(224,161,90,0.18),transparent_58%),linear-gradient(180deg,#222a33,#14191f)] text-[#cfc8bc]">
      <CategoryGlyph category={category} />
      <span className="text-[11px] font-medium tracking-[0.14em] uppercase">
        {category}
      </span>
    </div>
  );
}

function CategoryGlyph({ category }: { category: Category }) {
  const common = {
    viewBox: "0 0 48 48",
    className: "size-12",
    fill: "none",
    "aria-hidden": true as const,
  };

  if (category === "Knives") {
    return (
      <svg {...common}>
        <path
          d="M8 30.5 28 18l10 2.2-2.4 6.2L18 34.5 8 30.5Z"
          stroke="#d5dbe1"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M8 30.5h8.5a6 6 0 0 1 0 4H10"
          stroke="#e0a15a"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (category === "Flashlights") {
    return (
      <svg {...common}>
        <rect
          x="8"
          y="18"
          width="22"
          height="12"
          rx="3"
          stroke="#d5dbe1"
          strokeWidth="1.6"
        />
        <path
          d="M30 16h6.5A3.5 3.5 0 0 1 40 19.5v9a3.5 3.5 0 0 1-3.5 3.5H30"
          stroke="#e0a15a"
          strokeWidth="1.6"
        />
        <path d="M40 20.5 46 16M40 24h6M40 27.5 46 32" stroke="#e0a15a" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (category === "Multitools") {
    return (
      <svg {...common}>
        <path
          d="M18 10c2 4 2 8 0 14M30 10c-2 4-2 8 0 14"
          stroke="#d5dbe1"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path d="M16 24h16v10a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V24Z" stroke="#e0a15a" strokeWidth="1.6" />
        <circle cx="24" cy="29" r="1.4" fill="#e0a15a" />
      </svg>
    );
  }

  if (category === "Pens") {
    return (
      <svg {...common}>
        <path d="M14 34 30 10h4L20 34h-6Z" stroke="#d5dbe1" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M30 10h4l2 4" stroke="#e0a15a" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (category === "Watches") {
    return (
      <svg {...common}>
        <rect x="18" y="6" width="12" height="8" rx="2" stroke="#d5dbe1" strokeWidth="1.6" />
        <rect x="18" y="34" width="12" height="8" rx="2" stroke="#d5dbe1" strokeWidth="1.6" />
        <circle cx="24" cy="24" r="9" stroke="#e0a15a" strokeWidth="1.6" />
        <path d="M24 19.5V24l3 2" stroke="#f4efe8" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect x="10" y="16" width="28" height="20" rx="4" stroke="#e0a15a" strokeWidth="1.6" />
      <path d="M16 16v-2.5A5.5 5.5 0 0 1 21.5 8h5A5.5 5.5 0 0 1 32 13.5V16" stroke="#d5dbe1" strokeWidth="1.6" />
    </svg>
  );
}
