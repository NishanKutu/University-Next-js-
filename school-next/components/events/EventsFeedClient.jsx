"use client";

import * as React from "react";
import { Search, Sparkles, SlidersHorizontal, X, Orbit } from "lucide-react";
import EventsHeroSection from "@/components/events/EventsHeroSection";
import NewsTornadoVortex from "@/components/events/NewsTornadoVortex";
import {
  defaultEventsHeroData,
  defaultTornadoItems,
} from "@/lib/eventsFallbackData";

export default function EventsFeedClient({
  heroData = defaultEventsHeroData,
  items = defaultTornadoItems,
  itemsPerPage = 7,
}) {
  const feedAnchorRef = React.useRef(null);
  const [selectedCategory, setSelectedCategory] = React.useState("All");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [featuredOnly, setFeaturedOnly] = React.useState(false);

  const safeItems =
    Array.isArray(items) && items.length > 0 ? items : defaultTornadoItems;

  // Derive unique categories dynamically from MongoDB/CMS items
  const categories = React.useMemo(() => {
    const unique = Array.from(
      new Set(safeItems.map((item) => item.category).filter(Boolean)),
    );
    return ["All", ...unique];
  }, [safeItems]);

  // Filter items by category, featured status, and search query
  const filteredItems = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return safeItems.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (featuredOnly && !item.featured) {
        return false;
      }
      if (q) {
        const haystack = `${item.title || ""} ${item.excerpt || ""} ${
          item.category || ""
        } ${item.date || ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [safeItems, selectedCategory, featuredOnly, searchQuery]);

  const hasActiveFilters =
    selectedCategory !== "All" || featuredOnly || searchQuery.trim() !== "";

  const handleResetFilters = () => {
    setSelectedCategory("All");
    setFeaturedOnly(false);
    setSearchQuery("");
  };

  const scrollToFeed = () => {
    if (feedAnchorRef.current) {
      feedAnchorRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <div className="relative bg-transparent">
      {/* 1. SOLAR HORIZON EVENTS HERO */}
      <EventsHeroSection
        heroData={heroData}
        onScrollDown={scrollToFeed}
        targetId="events-feed"
      />

      {/* 2. VORTEX FILTER & SEARCH DOCK */}
      <section
        id="events-feed"
        ref={feedAnchorRef}
        className="relative z-20 scroll-mt-20 pt-8 pb-4"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border/80 bg-card/80 p-4 shadow-lg backdrop-blur-md sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Category Pills */}
              <div
                role="tablist"
                aria-label="Filter campus events by category"
                className="flex flex-wrap items-center gap-2"
              >
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(cat)}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        isActive
                          ? "border-amber-500 bg-amber-500 text-slate-950 shadow-[0_0_14px_rgba(245,158,11,0.35)]"
                          : "border-border/70 bg-background/70 text-muted-foreground hover:border-amber-500/40 hover:text-foreground"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Search Input + Featured Toggle */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-initial">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search events, hackathons..."
                    aria-label="Search events and news"
                    className="h-9 w-full rounded-full border border-border/80 bg-background/80 pr-8 pl-9 text-xs text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setFeaturedOnly((prev) => !prev)}
                  aria-pressed={featuredOnly}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-all ${
                    featuredOnly
                      ? "border-amber-500/60 bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      : "border-border/80 bg-background/80 text-muted-foreground hover:border-amber-500/40 hover:text-foreground"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  <span>Featured Only</span>
                </button>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-border/70 bg-muted/60 px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <SlidersHorizontal className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            {/* Active Result Counter Strip */}
            <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-2.5 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Orbit className="h-3 w-3 text-amber-500" />
                <span>
                  Orbiting{" "}
                  <strong className="font-semibold text-foreground">
                    {filteredItems.length}
                  </strong>{" "}
                  {filteredItems.length === 1 ? "chronicle" : "chronicles"}
                  {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}
                </span>
              </span>

              <span className="hidden sm:inline">
                Interactive 3D Vortex • Click any card for full story
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE 3D NEWS TORNADO VORTEX */}
      <section className="relative z-10 overflow-x-clip bg-transparent">
        <NewsTornadoVortex
          items={filteredItems}
          itemsPerPage={itemsPerPage}
          onPageChangeScrollTarget={feedAnchorRef}
        />
      </section>
    </div>
  );
}
