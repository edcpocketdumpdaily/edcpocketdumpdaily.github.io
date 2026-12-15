import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import {
  categoriesInUse,
  type CategoryFilter,
  type Product,
} from "@/lib/catalog.ts";
import { cn } from "@/lib/utils.ts";
import { useAccounts } from "@/components/AccountsProvider.tsx";
import { ProductCard } from "@/components/ProductCard.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";

const PAGE_SIZE = 24;
const NEW_WINDOW_DAYS = 14;
const NEW_MINIMUM = 6;
const NEW_FALLBACK_COUNT = 12;

type Scope = "new" | "saved" | CategoryFilter;

export function GearBrowser({ products }: { products: Product[] }) {
  const accounts = useAccounts();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("new");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [today] = useState(() => new Date());
  const filters = useMemo<CategoryFilter[]>(
    () => ["All", ...categoriesInUse(products)],
    [products],
  );
  const sorted = useMemo(() => [...products].sort(compareNewest), [products]);
  const recent = useMemo(
    () => sorted.filter((product) => isWithinLastDays(product.firstSeen, today, NEW_WINDOW_DAYS)),
    [sorted, today],
  );
  const usingFallback = recent.length < NEW_MINIMUM;
  const newest = usingFallback ? sorted.slice(0, NEW_FALLBACK_COUNT) : recent;

  const needle = query.trim().toLowerCase();
  const searching = needle.length > 0;
  const searchResults = useMemo(() => {
    if (!needle) return [];
    return sorted.filter((product) => {
      return (
        product.name.toLowerCase().includes(needle) ||
        product.description.toLowerCase().includes(needle)
      );
    });
  }, [needle, sorted]);
  const catalogResults = useMemo(() => {
    if (scope === "new" || scope === "saved") return [];
    return sorted.filter(
      (product) => scope === "All" || product.category === scope,
    );
  }, [scope, sorted]);
  const savedResults = useMemo(
    () => sorted.filter((product) => accounts.favorites.has(product.asin)),
    [accounts.favorites, sorted],
  );

  const activeScope: Scope = scope === "saved" && !accounts.email ? "new" : scope;
  const mode = searching
    ? "search"
    : activeScope === "new"
      ? "new"
      : activeScope === "saved"
        ? "saved"
        : "catalog";
  const fullList =
    mode === "new"
      ? newest
      : mode === "search"
        ? searchResults
        : mode === "saved"
          ? savedResults
          : catalogResults;
  const shown = mode === "new" ? fullList : fullList.slice(0, visible);
  const canLoadMore = mode !== "new" && shown.length < fullList.length;

  function showNew() {
    setQuery("");
    setScope("new");
    setVisible(PAGE_SIZE);
  }

  function showSaved() {
    if (!accounts.email) {
      accounts.openSignIn();
      return;
    }
    setQuery("");
    setScope("saved");
    setVisible(PAGE_SIZE);
  }

  function showCategory(category: CategoryFilter) {
    setQuery("");
    setScope(category);
    setVisible(PAGE_SIZE);
  }

  function updateQuery(value: string) {
    setQuery(value);
    setVisible(PAGE_SIZE);
  }

  const title =
    mode === "new"
      ? "New in the last 2 weeks"
      : mode === "search"
        ? "Search"
        : mode === "saved"
          ? "My gear"
          : scope === "All"
            ? "All gear"
            : scope;
  const summary = describeResults({
    shown: shown.length,
    total: fullList.length,
    mode,
    scope,
    usingFallback,
  });

  return (
    <section id="gear" aria-labelledby="gear-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="gear-heading" className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        {mode === "new" && usingFallback ? (
          <p className="text-sm leading-relaxed text-[#cfc8bc]">
            Fewer than {NEW_MINIMUM} pieces landed in the last 2 weeks, so these
            are the {NEW_FALLBACK_COUNT} newest.
          </p>
        ) : null}
      </div>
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
            onChange={(event) => updateQuery(event.target.value)}
            className="pr-11 pl-9"
          />
          {query ? (
            <button
              type="button"
              className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-[#cfc8bc] outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => updateQuery("")}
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
            <FilterButton pressed={!searching && activeScope === "new"} onClick={showNew}>
              New
            </FilterButton>
            {accounts.enabled ? (
              <FilterButton pressed={!searching && activeScope === "saved"} onClick={showSaved}>
                {accounts.favorites.size > 0 ? `My gear ${accounts.favorites.size}` : "My gear"}
              </FilterButton>
            ) : null}
            {filters.map((filter) => (
              <FilterButton
                key={filter}
                pressed={!searching && activeScope === filter}
                onClick={() => showCategory(filter)}
              >
                {filter}
              </FilterButton>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#101317] to-transparent lg:hidden"
          />
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p aria-live="polite" className="text-sm text-[#cfc8bc]">
          {summary}
        </p>
        {mode !== "new" ? (
          <button
            type="button"
            className="text-sm font-medium text-[#e0a15a] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            onClick={showNew}
          >
            Back to new
          </button>
        ) : null}
      </div>

      {fullList.length === 0 ? (
        <EmptyState searching={searching} scope={scope} onReset={showNew} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {shown.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                showHeart={accounts.enabled}
                saved={accounts.favorites.has(product.asin)}
                onToggle={() => void accounts.toggleFavorite(product.asin)}
                onTrack={accounts.enabled ? () => accounts.trackClick(product.asin) : undefined}
              />
            ))}
          </div>
          {canLoadMore ? (
            <Button
              type="button"
              variant="outline"
              className="mx-auto rounded-full"
              onClick={() => setVisible((count) => count + PAGE_SIZE)}
            >
              Load more
            </Button>
          ) : null}
        </>
      )}
    </section>
  );
}

function FilterButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "h-9 shrink-0 rounded-full border px-3 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        pressed
          ? "border-transparent bg-[#e0a15a] text-[#1a120c]"
          : "border-white/12 bg-white/5 text-[#f4efe8] hover:border-white/25",
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function describeResults({
  shown,
  total,
  mode,
  scope,
  usingFallback,
}: {
  shown: number;
  total: number;
  mode: "new" | "search" | "saved" | "catalog";
  scope: Scope;
  usingFallback: boolean;
}): string {
  if (total === 0) {
    if (mode === "search") return "No matches";
    if (mode === "saved") return "Nothing saved yet";
    if (scope === "All" || scope === "new") return "No gear yet";
    return `No ${scope.toLowerCase()} yet`;
  }
  const noun = total === 1 ? "piece" : "pieces";
  if (mode === "new") {
    return usingFallback
      ? `${total} newest ${noun}`
      : `${total} ${noun} from the last 2 weeks`;
  }
  if (mode === "saved" && shown >= total) return `${total} saved ${noun}`;
  if (shown < total) {
    const label = mode === "catalog" && scope !== "All" && scope !== "new" ? ` · ${scope}` : "";
    return `Showing ${shown} of ${total}${label}`;
  }
  if (mode === "catalog" && scope !== "All" && scope !== "new") {
    return `${total} ${noun} · ${scope}`;
  }
  return `${total} ${noun}`;
}

function EmptyState({
  searching,
  scope,
  onReset,
}: {
  searching: boolean;
  scope: Scope;
  onReset: () => void;
}) {
  const title = searching
    ? "Nothing in this pocket"
    : scope === "saved"
      ? "Nothing saved yet"
      : scope === "new" || scope === "All"
        ? "The dump is empty"
        : `No ${scope.toLowerCase()} yet`;
  const detail = searching
    ? "Try a different word, or go back to what landed in the last 2 weeks."
    : scope === "saved"
      ? "Heart a piece and it stays in this list."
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
        Back to new
      </Button>
    </div>
  );
}

function parseFirstSeen(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function isWithinLastDays(firstSeen: string, today: Date, days: number): boolean {
  const seen = parseFirstSeen(firstSeen);
  if (!seen) return false;
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const age = Math.round((startToday.getTime() - seen.getTime()) / 86_400_000);
  return age >= 0 && age <= days;
}

function compareNewest(a: Product, b: Product): number {
  const aDate = parseFirstSeen(a.firstSeen);
  const bDate = parseFirstSeen(b.firstSeen);
  if (aDate && bDate) {
    const byDate = b.firstSeen.localeCompare(a.firstSeen);
    if (byDate !== 0) return byDate;
    return a.name.localeCompare(b.name, "en");
  }
  if (aDate) return -1;
  if (bDate) return 1;
  return a.name.localeCompare(b.name, "en");
}
