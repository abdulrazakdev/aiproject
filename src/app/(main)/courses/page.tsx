"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { SearchInput } from "@/components/ui/search-input";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { CourseCard, type CourseCardData } from "@/components/course/course-card";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface CoursesApiResponse {
  courses: CourseCardData[];
  total: number;
  page: number;
  totalPages: number;
}

const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

const PRICE_RANGES = [
  { label: "All Prices", value: "" },
  { label: "Free", value: "free" },
  { label: "Under $50", value: "under50" },
  { label: "Under $100", value: "under100" },
] as const;

const SORT_OPTIONS = [
  { label: "Most Popular", value: "popular" },
  { label: "Newest", value: "newest" },
  { label: "Highest Rated", value: "rating" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
] as const;

const RATING_OPTIONS = [
  { label: "All Ratings", value: "" },
  { label: "4+ Stars", value: "4" },
  { label: "3+ Stars", value: "3" },
] as const;

const CATEGORIES = [
  "All Categories",
  "Web Development",
  "Data Science",
  "Mobile Development",
  "Design",
  "Business",
  "Marketing",
  "Photography",
  "Music",
] as const;

const PAGE_SIZE = 12;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function buildQueryString(params: Record<string, string>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  return sp.toString();
}

/* ------------------------------------------------------------------ */
/*  Loading skeleton                                                   */
/* ------------------------------------------------------------------ */

function CatalogSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-lg border overflow-hidden">
          <Skeleton className="aspect-video w-full" />
          <div className="p-4 space-y-3">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-5 w-16 mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sidebar filters                                                    */
/* ------------------------------------------------------------------ */

interface FilterSidebarProps {
  category: string;
  levels: string[];
  priceRange: string;
  minRating: string;
  onCategoryChange: (v: string) => void;
  onLevelToggle: (level: string) => void;
  onPriceChange: (v: string) => void;
  onRatingChange: (v: string) => void;
  onClearAll: () => void;
}

function FilterSidebar({
  category,
  levels,
  priceRange,
  minRating,
  onCategoryChange,
  onLevelToggle,
  onPriceChange,
  onRatingChange,
  onClearAll,
}: FilterSidebarProps) {
  const hasActiveFilters =
    category !== "" || levels.length > 0 || priceRange !== "" || minRating !== "";

  return (
    <aside className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs text-primary hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Category */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Category</label>
        <Select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat === "All Categories" ? "" : cat}>
              {cat}
            </option>
          ))}
        </Select>
      </div>

      {/* Level checkboxes */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Level</label>
        <div className="space-y-1.5">
          {LEVELS.map((level) => (
            <label
              key={level}
              className="flex items-center gap-2 text-sm cursor-pointer"
            >
              <input
                type="checkbox"
                checked={levels.includes(level)}
                onChange={() => onLevelToggle(level)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              {level}
            </label>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Price</label>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((pr) => (
            <label
              key={pr.value || "all"}
              className="flex items-center gap-2 text-sm cursor-pointer"
            >
              <input
                type="radio"
                name="price"
                checked={priceRange === pr.value}
                onChange={() => onPriceChange(pr.value)}
                className="h-4 w-4 accent-primary"
              />
              {pr.label}
            </label>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Rating</label>
        <div className="space-y-1.5">
          {RATING_OPTIONS.map((ro) => (
            <label
              key={ro.value || "all"}
              className="flex items-center gap-2 text-sm cursor-pointer"
            >
              <input
                type="radio"
                name="rating"
                checked={minRating === ro.value}
                onChange={() => onRatingChange(ro.value)}
                className="h-4 w-4 accent-primary"
              />
              {ro.label}
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/*  Mobile filter drawer                                               */
/* ------------------------------------------------------------------ */

function MobileFilterDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
        aria-hidden
      />
      <div className="fixed inset-y-0 left-0 z-50 w-72 bg-background p-6 shadow-xl overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Filters</h2>
          <button type="button" onClick={onClose} aria-label="Close filters">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

export default function CourseCatalogPage() {
  return (
    <React.Suspense fallback={<div className="flex items-center justify-center p-12 min-h-screen"><div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" /></div>}>
      <CourseCatalogContent />
    </React.Suspense>
  );
}

function CourseCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  /* ---- read URL state ---- */
  const search = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const levelsParam = searchParams.get("levels") ?? "";
  const levels = levelsParam ? levelsParam.split(",") : [];
  const priceRange = searchParams.get("price") ?? "";
  const minRating = searchParams.get("rating") ?? "";
  const sort = searchParams.get("sort") ?? "popular";
  const page = Number(searchParams.get("page") ?? "1");

  /* ---- local state ---- */
  const [data, setData] = React.useState<CoursesApiResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  /* ---- push URL ---- */
  const pushParams = React.useCallback(
    (overrides: Record<string, string>) => {
      const current: Record<string, string> = {};
      searchParams.forEach((v, k) => {
        current[k] = v;
      });
      const merged = { ...current, ...overrides };
      // reset page when filters change unless page is explicitly being set
      if (!("page" in overrides)) merged.page = "1";
      const qs = buildQueryString(merged);
      router.push(`/courses${qs ? `?${qs}` : ""}`);
    },
    [router, searchParams]
  );

  /* ---- filter handlers ---- */
  const handleSearch = (value: string) => pushParams({ q: value });
  const handleCategoryChange = (v: string) => pushParams({ category: v });
  const handleLevelToggle = (level: string) => {
    const next = levels.includes(level)
      ? levels.filter((l) => l !== level)
      : [...levels, level];
    pushParams({ levels: next.join(",") });
  };
  const handlePriceChange = (v: string) => pushParams({ price: v });
  const handleRatingChange = (v: string) => pushParams({ rating: v });
  const handleSortChange = (v: string) => pushParams({ sort: v });
  const handlePageChange = (p: number) =>
    pushParams({ page: String(p) });
  const handleClearAll = () => {
    router.push("/courses");
  };

  /* ---- fetch ---- */
  React.useEffect(() => {
    const controller = new AbortController();

    async function fetchCourses() {
      setLoading(true);
      setError(null);

      const params: Record<string, string> = {
        page: String(page),
        limit: String(PAGE_SIZE),
      };
      if (search) params.q = search;
      if (category) params.category = category;
      if (levelsParam) params.levels = levelsParam;
      if (priceRange) params.price = priceRange;
      if (minRating) params.rating = minRating;
      if (sort) params.sort = sort;

      const qs = new URLSearchParams(params).toString();

      try {
        const res = await fetch(`/api/courses?${qs}`, {
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("Failed to load courses");

        const json: CoursesApiResponse = await res.json();
        setData(json);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "An unexpected error occurred"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchCourses();
    return () => controller.abort();
  }, [search, category, levelsParam, priceRange, minRating, sort, page]);

  /* ---- active filter pills ---- */
  const activeFilters: { label: string; onRemove: () => void }[] = [];
  if (category) {
    activeFilters.push({
      label: category,
      onRemove: () => handleCategoryChange(""),
    });
  }
  levels.forEach((l) => {
    activeFilters.push({
      label: l,
      onRemove: () => handleLevelToggle(l),
    });
  });
  if (priceRange) {
    const prLabel =
      PRICE_RANGES.find((p) => p.value === priceRange)?.label ?? priceRange;
    activeFilters.push({
      label: prLabel,
      onRemove: () => handlePriceChange(""),
    });
  }
  if (minRating) {
    activeFilters.push({
      label: `${minRating}+ Stars`,
      onRemove: () => handleRatingChange(""),
    });
  }

  /* ---- shared filter sidebar props ---- */
  const filterProps: FilterSidebarProps = {
    category,
    levels,
    priceRange,
    minRating,
    onCategoryChange: handleCategoryChange,
    onLevelToggle: handleLevelToggle,
    onPriceChange: handlePriceChange,
    onRatingChange: handleRatingChange,
    onClearAll: handleClearAll,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Explore Courses</h1>
        {data && !loading && (
          <p className="mt-1 text-sm text-muted-foreground">
            {data.total.toLocaleString()} course{data.total !== 1 ? "s" : ""}{" "}
            available
          </p>
        )}
      </div>

      {/* Search + sort bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onSearch={handleSearch}
          onChange={() => {}}
          placeholder="Search courses..."
          className="flex-1"
        />

        <div className="flex items-center gap-2">
          {/* Mobile filter button */}
          <Button
            variant="outline"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            Filters
          </Button>

          <Select
            value={sort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="w-48"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Active filter pills */}
      {activeFilters.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {activeFilters.map((f) => (
            <span
              key={f.label}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
            >
              {f.label}
              <button
                type="button"
                onClick={f.onRemove}
                className="ml-0.5 hover:text-primary/70"
                aria-label={`Remove ${f.label} filter`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={handleClearAll}
            className="text-xs text-muted-foreground hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main content area with sidebar */}
      <div className="flex gap-8">
        {/* Desktop sidebar */}
        <div className="hidden lg:block w-56 shrink-0">
          <FilterSidebar {...filterProps} />
        </div>

        {/* Mobile filter drawer */}
        <MobileFilterDrawer
          open={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
        >
          <FilterSidebar {...filterProps} />
        </MobileFilterDrawer>

        {/* Course grid */}
        <div className="flex-1 min-w-0">
          {loading && <CatalogSkeleton />}

          {error && !loading && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center">
              <p className="text-sm text-destructive">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => window.location.reload()}
              >
                Try again
              </Button>
            </div>
          )}

          {!loading && !error && data && data.courses.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-lg font-medium">No courses found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try adjusting your filters or search query.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={handleClearAll}
              >
                Clear filters
              </Button>
            </div>
          )}

          {!loading && !error && data && data.courses.length > 0 && (
            <>
              <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
                {data.courses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>

              {data.totalPages > 1 && (
                <div className="mt-8">
                  <Pagination
                    currentPage={data.page}
                    totalPages={data.totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
