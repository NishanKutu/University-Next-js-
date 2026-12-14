"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Clock,
  MapPin,
  Orbit,
  Sparkles,
  Users,
  CheckCircle2,
  Share2,
  Check,
} from "lucide-react";

export const defaultEventDetailFallback = {
  slug: "winnerverse-phase-1",
  title: "Winnerverse Phase 1: Love and Thunder",
  category: "Inter-House Fest",
  date: "Jul 02, 2026",
  time: "10:00 AM – 4:30 PM",
  venue: "Main Solar Courtyard & Auditorium",
  organizer: "Student Council & House Captains",
  featured: true,
  excerpt:
    "An exhilarating opening week packed with inter-house trivia, stage performances, and creative campus challenges.",
  image:
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80",
  content: [
    "Winnerverse Phase 1: Love and Thunder officially launched the 2026 inter-house championship season across our campus, bringing together all four student houses for a full day of live stage performances, rapid-fire STEM and pop-culture trivia, and collaborative design sprints.",
    "Students competed across five arenas—testing creative storytelling, live debate, acoustic music, and quick-thinking team strategy—while earning crucial opening points toward the annual Chancellor's Cup.",
    "The opening ceremony also introduced new student-led clubs and mentorship pods, setting an energetic benchmark for the academic year ahead.",
  ],
  highlights: [
    "Inter-house live trivia & rapid-fire quiz championship",
    "Original student band performances & theatrical showcases",
    "Interactive innovation booths curated by student clubs",
    "Live leaderboard scoring toward the 2026 House Cup",
  ],
  schedule: [
    {
      time: "10:00 AM",
      title: "Opening Solar Torch Ceremony",
      detail: "House captains parade and welcome remarks at Main Courtyard.",
    },
    {
      time: "11:30 AM",
      title: "Inter-House Trivia & Arena Challenges",
      detail: "Four-house knockout rounds across logic, tech, and culture.",
    },
    {
      time: "02:30 PM",
      title: "Live Stage Showcase & Grand Finale",
      detail: "Musical performances, drama acts, and Phase 1 standings reveal.",
    },
  ],
  gallery: [
    "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
  ],
  ctaLabel: "Register / Inquire for Upcoming Events",
  ctaLink: "/contact",
};

export default function EventDetailView({ event, relatedEvents = [] }) {
  const [copied, setCopied] = React.useState(false);

  const data = event || defaultEventDetailFallback;

  // Normalize narrative paragraphs whether backend stores string or string[]
  const paragraphs = Array.isArray(data.content)
    ? data.content
    : typeof data.content === "string" && data.content.trim()
      ? data.content.split(/\n+/)
      : [data.excerpt || defaultEventDetailFallback.excerpt];

  const highlights = Array.isArray(data.highlights) ? data.highlights : [];
  const schedule = Array.isArray(data.schedule) ? data.schedule : [];
  const gallery = Array.isArray(data.gallery) ? data.gallery : [];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="relative z-10 bg-transparent pt-8 pb-24 md:pt-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* ---------------- TOP NAVIGATION & SHARE BAR ---------------- */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/events"
            className="group inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-4 py-2 text-xs font-semibold text-foreground backdrop-blur-md transition-all hover:border-amber-500/50 hover:text-amber-500"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-amber-500 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to News & Events</span>
          </Link>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-card/80 px-4 py-2 text-xs font-medium text-muted-foreground backdrop-blur-md transition-colors hover:border-amber-500/50 hover:text-foreground"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-emerald-500">Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-amber-500" />
                <span>Share Chronicle</span>
              </>
            )}
          </button>
        </div>

        {/* ---------------- EVENT HEADER ---------------- */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {data.category && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                <Orbit className="h-3.5 w-3.5" />
                <span>{data.category}</span>
              </span>
            )}

            {data.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-extrabold tracking-wider text-slate-950 uppercase">
                <Sparkles className="h-3 w-3" />
                <span>Featured Highlight</span>
              </span>
            )}
          </div>

          <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            {data.title}
          </h1>

          {data.excerpt && (
            <p className="max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {data.excerpt}
            </p>
          )}

          {/* Metadata Pill Strip */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 text-xs font-medium text-muted-foreground sm:text-sm">
            {data.date && (
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-amber-500" />
                <time>{data.date}</time>
              </div>
            )}

            {data.time && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-500" />
                <span>{data.time}</span>
              </div>
            )}

            {data.venue && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-500" />
                <span>{data.venue}</span>
              </div>
            )}

            {data.organizer && (
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-amber-500" />
                <span>{data.organizer}</span>
              </div>
            )}
          </div>
        </header>

        {/* ---------------- HERO COVER IMAGE ---------------- */}
        {data.image && (
          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-3xl border border-border/80 bg-muted shadow-2xl">
            <Image
              src={data.image}
              alt={data.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/50 to-transparent"
            />
          </div>
        )}

        {/* ---------------- MAIN TWO-COLUMN CONTENT + SIDEBAR ---------------- */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left 8 Cols: Full Narrative, Highlights & Gallery */}
          <div className="space-y-10 lg:col-span-8">
            <div className="space-y-5 rounded-3xl border border-border/80 bg-card/85 p-6 shadow-sm backdrop-blur-md sm:p-8">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Event Overview
              </h2>
              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>

            {/* Key Highlights */}
            {highlights.length > 0 && (
              <div className="rounded-3xl border border-border/80 bg-card/85 p-6 shadow-sm backdrop-blur-md sm:p-8">
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  Key Highlights
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {highlights.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs font-medium text-foreground sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Photo Gallery (If uploaded from Admin CMS) */}
            {gallery.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  Campus Moments Gallery
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {gallery.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border/80 bg-muted shadow-md"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${data.title} gallery ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 100vw, 450px"
                        className="object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right 4 Cols: Event Schedule Timeline & Action Card */}
          <aside className="space-y-6 lg:col-span-4">
            {schedule.length > 0 && (
              <div className="rounded-3xl border border-border/80 bg-card/85 p-6 shadow-sm backdrop-blur-md">
                <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
                  <Clock className="h-4 w-4 text-amber-500" />
                  <span>Programme Schedule</span>
                </h3>

                <ol className="mt-5 space-y-5 border-l border-amber-500/35 pl-4">
                  {schedule.map((slot, idx) => (
                    <li key={idx} className="relative">
                      <span className="absolute top-1.5 -left-[21px] h-2.5 w-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                      <p className="text-[11px] font-bold tracking-wider text-amber-600 uppercase dark:text-amber-400">
                        {slot.time}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-foreground">
                        {slot.title}
                      </p>
                      {slot.detail && (
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {slot.detail}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Participation / Inquiry CTA Card */}
            <div className="rounded-3xl border border-amber-500/35 bg-gradient-to-br from-amber-500/15 via-card/90 to-card/90 p-6 shadow-md backdrop-blur-md">
              <p className="text-xs font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
                Get Involved
              </p>
              <h3 className="mt-1.5 text-lg font-bold text-foreground">
                Want to participate or host a student showcase?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Connect with the Student Affairs & Events Desk for upcoming
                registrations, club partnerships, and media passes.
              </p>
              <Button
                asChild
                className="mt-5 w-full rounded-full bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400"
              >
                <Link
                  href={data.ctaLink || "/contact"}
                  className="inline-flex items-center justify-center gap-1.5"
                >
                  <span>{data.ctaLabel || "Contact Events Desk"}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </aside>
        </div>

        {/* ---------------- RELATED EVENTS STRIP ---------------- */}
        {relatedEvents.length > 0 && (
          <section className="mt-16 border-t border-border/60 pt-12">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                More Campus Chronicles
              </h2>
              <Link
                href="/events"
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 hover:underline dark:text-amber-400"
              >
                <span>View All</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedEvents.slice(0, 3).map((rel) => (
                <Link
                  key={rel.id || rel.slug}
                  href={rel.slug || "/events"}
                  className="group overflow-hidden rounded-2xl border border-border/80 bg-card/85 shadow-sm backdrop-blur-md transition-all hover:-translate-y-1 hover:border-amber-500/45 hover:shadow-xl"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                    {rel.image && (
                      <Image
                        src={rel.image}
                        alt={rel.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 360px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {rel.date} • {rel.category}
                    </p>
                    <h3 className="mt-1.5 line-clamp-1 text-base font-bold text-foreground transition-colors group-hover:text-amber-500">
                      {rel.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                      {rel.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
