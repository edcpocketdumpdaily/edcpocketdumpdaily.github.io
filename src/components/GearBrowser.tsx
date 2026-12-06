import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import {
  categoriesInUse,
  type CategoryFilter,
  type Product,
} from "@/lib/catalog.ts";
import { cn } from "@/lib/utils.ts";
import { ProductCard } from "@/components/ProductCard.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";

export function GearBrowser({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");
  const filters = useMemo<CategoryFilter[]>(
    () => ["All", ...categoriesInUse(products)],
    [products],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      if (category !== "All" && product.category !== category) return false;
      if (!needle) return true;
      return (
        product.name.toLowerCase().includes(needle) ||
        product.description.toLowerCase().includes(needle) ||
        product.category.toLowerCase().includes(needle)
      );
    });
  }, [category, products, query]);

  function reset() {
    setQuery("");
    setCategory("All");
  }

  const summary = describeResults(filtered.length, category, query);

  return (
    <section id="gear" aria-labelledby="gear-heading" className="flex flex-col gap-4">
      <h2 id="gear-heading" className="sr-only">
        Gear from the pocket dumps
      </h2>
      <form
        role="search"
        className="flex flex-col gap-3"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="relative">
          <label htmlFor="gear-search" className="sr-only">
            Search gear
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#9c958a]"
          />
          <Input
            id="gear-search"
            type="search"
            enterKeyHint="search"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={query}
            placeholder="Search a knife, light, or tool"
            onChange={(event) => setQuery(event.target.value)}
            className="pr-11 pl-9"
          />
          {query ? (
            <button
              type="button"
              className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-[#cfc8bc] outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
        <div className="relative">
          <div
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
            role="toolbar"
            aria-label="Categories"
          >
            {filters.map((filter) => {
              const selected = filter === category;
              return (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={selected}
                  className={cn(
                    "h-9 shrink-0 rounded-full border px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected
                      ? "border-transparent bg-[#e0a15a] text-[#1a120c]"
                      : "border-white/12 bg-white/5 text-[#f4efe8] hover:border-white/25",
                  )}
                  onClick={() => setCategory(filter)}
                >
                  {filter}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#101317] to-transparent lg:hidden"
          />
        </div>
      </form>

      <p aria-live="polite" className="text-sm text-[#cfc8bc]">
        {summary}
      </p>

      {filtered.length === 0 ? (
        <EmptyState category={category} query={query} onReset={reset} />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

function describeResults(
  count: number,
  category: CategoryFilter,
  query: string,
): string {
  if (count === 0) {
    if (query.trim()) return "No matches";
    if (category === "All") return "No gear yet";
    return `No ${category.toLowerCase()} yet`;
  }
  const noun = count === 1 ? "piece" : "pieces";
  if (category === "All" && !query.trim()) return `${count} ${noun} in the dump`;
  if (category === "All") return `${count} ${noun}`;
  return `${count} ${noun} · ${category}`;
}

function EmptyState({
  category,
  query,
  onReset,
}: {
  category: CategoryFilter;
  query: string;
  onReset: () => void;
}) {
  const searching = query.trim().length > 0;
  const title = searching
    ? "Nothing in this pocket"
    : category === "All"
      ? "The dump is empty"
      : `No ${category.toLowerCase()} yet`;
  const detail = searching
    ? "Try a different word, or clear the filters and look through everything."
    : "When a video features one, it will show up here.";

  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-white/4 px-4 py-10 text-center">
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#cfc8bc]">
        {detail}
      </p>
      <Button
        type="button"
        variant="outline"
        className="mt-5 rounded-full"
        onClick={onReset}
      >
        Show everything
      </Button>
    </div>
  );
}
