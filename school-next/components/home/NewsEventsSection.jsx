"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Orbit,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export const defaultNewsEventsData = {
  eyebrow: "Campus Dispatch & Chronicles",
  titlePrefix: "News &",
  titleHighlight: "Events",
  subtitle:
    "Our institution focuses on providing quality education to its students by not just learning from industry experts, but also thriving through vibrant extra-curricular milestones.",
  viewAllLabel: "View All Events & News",
  viewAllLink: "/events",
  items: [
    {
      id: "ne-1",
      date: "Jul 02, 2026",
      category: "Inter-House Fest",
      title: "Winnerverse Phase 1: Love and Thunder",
      excerpt:
        "An exhilarating opening week packed with inter-house trivia, stage performances, and creative campus challenges.",
      image:
        "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80",
      slug: "/events",
    },
    {
      id: "ne-2",
      date: "Jul 16, 2026",
      category: "Flagship Event",
      title: "Winnerverse Phase 2: Ad-Vengers",
      excerpt:
        "The second instalment of the Winnerverse series challenged student teams to pitch live brand campaigns before industry judges.",
      image:
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
      slug: "/events",
    },
    {
      id: "ne-3",
      date: "Jul 20, 2026",
      category: "Annual Showcase",
      title: "I Am Campus 2026",
      excerpt:
        "Inspired by classic cinema and theatrical storytelling, all student houses united to celebrate music, drama, and campus spirit.",
      image:
        "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80",
      slug: "/events",
    },
    {
      id: "ne-4",
      date: "Jul 24, 2026",
      category: "Tech & Cybersecurity",
      title: "The Guardian of Cyberspace",
      excerpt:
        "Cybersecurity students competed in a high-stakes Capture-The-Flag defense simulation and network forensics tournament.",
      image:
        "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80",
      slug: "/events",
    },
    {
      id: "ne-5",
      date: "Jul 29, 2026",
      category: "Developer Hackathon",
      title: "Go Web 2026",
      excerpt:
        "Aspiring full-stack developers built and deployed functional web applications in an intense 24-hour campus coding sprint.",
      image:
        "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
      slug: "/events",
    },
    {
      id: "ne-6",
      date: "Aug 04, 2026",
      category: "Grand Finale",
      title: "Who's Got The Spark? Finale",
      excerpt:
        "Reaching the climax of the Winnerverse season, houses gathered in the main auditorium for the championship announcement.",
      image:
        "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80",
      slug: "/events",
    },
    {
      id: "ne-7",
      date: "Aug 12, 2026",
      category: "Athletics",
      title: "Inter-College Basketball Tournament",
      excerpt:
        "High-energy court action as student athletes competed in the annual championship cup cheered on by the entire campus.",
      image:
        "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80",
      slug: "/events",
    },
  ],
};

export default function NewsEventsSection({ newsEventsData }) {
  const sectionRef = React.useRef(null);
  const targetProgressRef = React.useRef(0);
  const smoothProgressRef = React.useRef(0);
  const touchStartXRef = React.useRef(null);

  const [scrollProgress, setScrollProgress] = React.useState(0);
  const [hasUserInteracted, setHasUserInteracted] = React.useState(false);
  const [selectedCategory, setSelectedCategory] = React.useState("All");

  const eyebrow = newsEventsData?.eyebrow ?? defaultNewsEventsData.eyebrow;
  const titlePrefix =
    newsEventsData?.titlePrefix ?? defaultNewsEventsData.titlePrefix;
  const titleHighlight =
    newsEventsData?.titleHighlight ?? defaultNewsEventsData.titleHighlight;
  const subtitle = newsEventsData?.subtitle ?? defaultNewsEventsData.subtitle;
  const viewAllLabel =
    newsEventsData?.viewAllLabel ?? defaultNewsEventsData.viewAllLabel;
  const viewAllLink =
    newsEventsData?.viewAllLink ?? defaultNewsEventsData.viewAllLink;

  const allItems =
    Array.isArray(newsEventsData?.items) && newsEventsData.items.length > 0
      ? newsEventsData.items
      : defaultNewsEventsData.items;

  // Dynamic category tabs derived from CMS items
  const categories = React.useMemo(() => {
    const unique = Array.from(
      new Set(allItems.map((item) => item.category).filter(Boolean)),
    );
    return unique.length > 1 ? ["All", ...unique] : [];
  }, [allItems]);

  const items = React.useMemo(() => {
    if (selectedCategory === "All") return allItems;
    const filtered = allItems.filter(
      (item) => item.category === selectedCategory,
    );
    return filtered.length > 0 ? filtered : allItems;
  }, [allItems, selectedCategory]);

  const total = items.length;
  const [activeIndex, setActiveIndex] = React.useState(total > 1 ? 1 : 0);

  const effectiveActiveIndex =
    !hasUserInteracted && selectedCategory === "All" && total >= 3
      ? scrollProgress > 0.62
        ? 2
        : 1
      : Math.min(activeIndex, Math.max(0, total - 1));

  // Smooth scroll progress for the Solar Eclipse title reveal
  React.useEffect(() => {
    let frameId;

    const handleScroll = () => {
      if (!sectionRef.current) return;

      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const startTrigger = windowHeight * 0.92;
      const endTrigger = windowHeight * 0.15;

      const raw =
        (startTrigger - rect.top) / Math.max(1, startTrigger - endTrigger);

      targetProgressRef.current = Math.min(1, Math.max(0, raw));
    };

    const animate = () => {
      const diff = targetProgressRef.current - smoothProgressRef.current;

      if (Math.abs(diff) > 0.0005) {
        smoothProgressRef.current += diff * 0.08;
        setScrollProgress(smoothProgressRef.current);
      }

      frameId = requestAnimationFrame(animate);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    frameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      cancelAnimationFrame(frameId);
    };
  }, []);

  const handlePrev = () => {
    if (total <= 1) return;
    setHasUserInteracted(true);
    setActiveIndex((effectiveActiveIndex - 1 + total) % total);
  };

  const handleNext = () => {
    if (total <= 1) return;
    setHasUserInteracted(true);
    setActiveIndex((effectiveActiveIndex + 1) % total);
  };

  const handleSelect = (idx) => {
    setHasUserInteracted(true);
    setActiveIndex(idx);
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setHasUserInteracted(true);
    setActiveIndex(0);
  };

  const onTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    if (Math.abs(deltaX) > 45) {
      if (deltaX > 0) handlePrev();
      else handleNext();
    }
    touchStartXRef.current = null;
  };

  // Circular shortest-distance offset so cards wrap seamlessly around both ends
  const getCircularOffset = (index) => {
    let diff = index - effectiveActiveIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const headerReveal = Math.min(1, Math.max(0, scrollProgress * 2.4));
  const easedHeader = 1 - Math.pow(1 - headerReveal, 3);

  return (
    <section
      ref={sectionRef}
      className="relative z-20 overflow-hidden border-t border-border/50 bg-background py-16 md:py-24"
    >
      {/* CENTERED SOLAR-REVEAL HEADER */}
      <div
        style={{
          opacity: 0.25 + 0.75 * easedHeader,
          transform: `translateY(${(1 - easedHeader) * 24}px) scale(${0.96 + 0.04 * easedHeader})`,
        }}
        className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8"
      >
        {eyebrow && (
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{eyebrow}</span>
          </div>
        )}

        <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl">
          <span>{titlePrefix} </span>
          <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 bg-clip-text text-transparent">
            {titleHighlight}
          </span>
        </h2>

        {subtitle && (
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {subtitle}
          </p>
        )}

        {/* EXPANDING SOLAR HORIZON LINE */}
        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex items-center justify-center gap-2"
        >
          <span
            style={{ width: `${Math.round(48 * easedHeader)}px` }}
            className="h-px bg-gradient-to-r from-transparent to-amber-500/60 transition-all duration-150"
          />
          <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.9)]" />
          <span
            style={{ width: `${Math.round(48 * easedHeader)}px` }}
            className="h-px bg-gradient-to-l from-transparent to-amber-500/60 transition-all duration-150"
          />
        </div>

        {/* CATEGORY FILTER PILLS */}
        {categories.length > 0 && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? "border-amber-500/60 bg-amber-500 text-slate-950 font-semibold shadow-xs"
                      : "border-border/80 bg-card/70 text-muted-foreground hover:border-amber-500/40 hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* WIDE SOLAR HORIZONTAL ORBIT STAGE */}
      <div className="relative z-10 mt-10">
        {/* SOLAR TRAJECTORY EQUATOR LINE */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 flex -translate-y-1/2 items-center justify-center"
        >
          <div className="h-px w-full max-w-[1500px] bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />
          <div className="absolute h-[360px] w-[360px] rounded-full bg-amber-500/[0.07] blur-3xl" />
        </div>

        {/* EDGE GRADIENT MASKS */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-30 hidden w-20 bg-gradient-to-r from-background to-transparent sm:block lg:w-36"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-30 hidden w-20 bg-gradient-to-l from-background to-transparent sm:block lg:w-36"
        />

        {/* FIVE-SLOT ORBITAL TRACK */}
        <div
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="relative mx-auto flex h-[450px] max-w-[1600px] items-center justify-center sm:h-[480px]"
        >
          {items.map((item, idx) => {
            const offset = getCircularOffset(idx);
            const isCenter = offset === 0;
            const isNear = Math.abs(offset) === 1;

            let positionClass =
              "translate-x-0 scale-75 opacity-0 pointer-events-none z-0";

            if (total === 1) {
              positionClass = "translate-x-0 scale-100 opacity-100 z-20";
            } else if (isCenter) {
              positionClass = "translate-x-0 scale-100 opacity-100 z-20";
            } else if (offset === -1) {
              positionClass =
                "-translate-x-[68%] sm:-translate-x-[96%] lg:-translate-x-[104%] scale-[0.86] opacity-80 hover:opacity-100 z-10 cursor-pointer";
            } else if (offset === 1) {
              positionClass =
                "translate-x-[68%] sm:translate-x-[96%] lg:translate-x-[104%] scale-[0.86] opacity-80 hover:opacity-100 z-10 cursor-pointer";
            } else if (offset === -2 && total >= 5) {
              positionClass =
                "-translate-x-[135%] lg:-translate-x-[196%] scale-[0.74] opacity-35 pointer-events-none z-0 hidden sm:block";
            } else if (offset === 2 && total >= 5) {
              positionClass =
                "translate-x-[135%] lg:translate-x-[196%] scale-[0.74] opacity-35 pointer-events-none z-0 hidden sm:block";
            }

            return (
              <div
                key={item.id || idx}
                onClick={() => {
                  if (isNear) handleSelect(idx);
                }}
                className={`absolute w-[290px] transition-all duration-500 ease-out sm:w-[345px] md:w-[380px] ${positionClass}`}
              >
                {/* ACTIVE SOLAR CORONA GLOW */}
                {isCenter && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-2 -z-10 rounded-3xl bg-gradient-to-tr from-amber-500/25 via-orange-400/15 to-sky-500/15 blur-xl"
                  />
                )}

                <article
                  className={`group overflow-hidden rounded-2xl border backdrop-blur-md transition-all duration-500 ${
                    isCenter
                      ? "border-amber-500/45 bg-card/95 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.16)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)]"
                      : "border-border/70 bg-card/80 shadow-md"
                  }`}
                >
                  {/* EVENT COVER IMAGE */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.title || "Campus event"}
                        fill
                        sizes="(max-width: 640px) 290px, (max-width: 768px) 345px, 380px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-500/20 to-orange-500/10">
                        <Orbit className="h-8 w-8 text-amber-500" />
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/60 to-transparent" />

                    {item.category && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/85 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-foreground uppercase backdrop-blur-sm">
                        <Orbit className="h-3 w-3 text-amber-500" />
                        <span>{item.category}</span>
                      </span>
                    )}
                  </div>

                  {/* CARD BODY */}
                  <div className="p-5 text-center sm:p-6">
                    <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5 text-amber-500" />
                      <time>{item.date}</time>
                    </div>

                    <h3 className="mt-2 line-clamp-1 text-lg font-bold tracking-tight text-foreground sm:text-xl">
                      {isCenter ? (
                        <Link
                          href={item.slug || "/events"}
                          className="inline-flex items-center justify-center gap-1 transition-colors hover:text-amber-600 dark:hover:text-amber-400"
                        >
                          <span>{item.title}</span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-amber-500" />
                        </Link>
                      ) : (
                        item.title
                      )}
                    </h3>

                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {item.excerpt}
                    </p>

                    {isCenter && (
                      <div className="mt-4 pt-1">
                        <Link
                          href={item.slug || "/events"}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 transition hover:underline dark:text-amber-400"
                        >
                          <span>Read Full Dispatch</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        {/* NAVIGATION ARROWS, ORBIT DOTS & VIEW ALL */}
        <div className="relative z-20 mt-4 flex flex-col items-center px-4">
          <div className="flex items-center gap-5 rounded-full border border-border/60 bg-background/85 px-4 py-1.5 shadow-xs backdrop-blur-md">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handlePrev}
              disabled={total <= 1}
              aria-label="Previous news or event"
              className="h-9 w-9 rounded-full border-border/80 bg-card/85 transition-all hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {/* PLANETARY DOT INDICATORS */}
            <div className="flex items-center gap-2">
              {items.map((item, idx) => {
                const isActive = idx === effectiveActiveIndex;

                return (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    aria-label={`View ${item.title || `item ${idx + 1}`}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`cursor-pointer rounded-full transition-all duration-300 ${
                      isActive
                        ? "h-2.5 w-6 bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.75)]"
                        : "h-2 w-2 bg-muted-foreground/35 hover:bg-muted-foreground/65"
                    }`}
                  />
                );
              })}
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleNext}
              disabled={total <= 1}
              aria-label="Next news or event"
              className="h-9 w-9 rounded-full border-border/80 bg-card/85 transition-all hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* VIEW ALL BUTTON */}
          {viewAllLabel && (
            <div className="mt-7">
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-full border-amber-500/40 bg-card/85 px-8 font-semibold text-foreground shadow-sm backdrop-blur-md transition-all hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400"
              >
                <Link
                  href={viewAllLink}
                  className="inline-flex items-center gap-2"
                >
                  <span>{viewAllLabel}</span>
                  <ArrowRight className="h-4 w-4 text-amber-500" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
