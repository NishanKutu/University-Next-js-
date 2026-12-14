"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Orbit, Quote, Sparkles, ArrowRight } from "lucide-react";

const MAX_VISIBLE_STORIES = 4;

export const defaultStoriesData = {
  eyebrow: "Scholar Voices",
  title: "Scholarship Recipient Stories",
  subtitle:
    "Hover or tap any scholar portrait to read how merit scholarships transformed their academic journey and global career trajectory.",
  viewAllLabel: "Explore All Scholar Stories",
  viewAllLink: "/scholarship-programs",
  stories: [
    {
      id: "story-1",
      name: "Angana Bhattarai",
      scholarshipTag: "AAA Undergraduate Scholar",
      program: "BSc (Hons) Computing",
      image:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
      quote:
        "Receiving the AAA Scholarship pushed me to stay consistent in every module and student project. The mentorship and hands-on lab culture here turned my curiosity in software engineering into real industry readiness.",
    },
    {
      id: "story-2",
      name: "Anush Nepal",
      scholarshipTag: "Full-Fledged Postgraduate Scholar",
      program: "MSc Information Technology",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
      quote:
        "Today, because of this institution, I stand transformed academically, socially, emotionally, and mentally to an extent unrecognizable before. The full-tide postgraduate scholarship is a manifestation of my efforts, struggles, and pursuit of becoming a better self one day at a time.",
    },
    {
      id: "story-3",
      name: "Trizan Manandhar",
      scholarshipTag: "ISH & Partner University Scholar",
      program: "International Postgraduate Pathway, UK",
      image:
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
      quote:
        "This scholarship programme is a boon for people like me who wish to gain that competitive edge professionally as I was exposed to a vast array of experiences at an international level. I hope all future students take full advantage of this glorious opportunity.",
    },
    {
      id: "story-4",
      name: "Arun Acharya",
      scholarshipTag: "ISH & Partner University Scholar",
      program: "Global Exchange & Research Fellow",
      image:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
      quote:
        "Studying and collaborating in London through our university partnership broadened my worldview overnight. From international classrooms to global industry networking, this scholarship opened doors I once only imagined.",
    },
  ],
};

export default function ScholarshipStoriesSection({ storiesData }) {
  const eyebrow = storiesData?.eyebrow ?? defaultStoriesData.eyebrow;
  const title = storiesData?.title ?? defaultStoriesData.title;
  const subtitle = storiesData?.subtitle ?? defaultStoriesData.subtitle;
  const viewAllLabel =
    storiesData?.viewAllLabel || defaultStoriesData.viewAllLabel;
  const viewAllLink =
    storiesData?.viewAllLink || defaultStoriesData.viewAllLink;

  const stories =
    storiesData?.stories && storiesData.stories.length > 0
      ? storiesData.stories
      : defaultStoriesData.stories;

  // Always cap the Home Page strip to 1 row of 4 cards
  const visibleStories = stories.slice(0, MAX_VISIBLE_STORIES);

  // Supports tap-to-reveal on touchscreens alongside smooth desktop hover
  const [activeId, setActiveId] = React.useState(null);

  const handleCardToggle = (id) => {
    setActiveId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="relative z-20 overflow-hidden bg-background pt-6 pb-20 md:pt-10 md:pb-28">
      {/* Subtle Ambient Solar Corona */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 h-64 w-[520px] -translate-x-1/2 rounded-full bg-amber-500/[0.06] blur-3xl"
      />

      {/* ---------------- CENTERED EDITORIAL HEADER ---------------- */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        {eyebrow && (
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{eyebrow}</span>
          </div>
        )}

        <h2 className="text-2xl font-bold tracking-[0.12em] text-foreground uppercase sm:text-3xl md:text-4xl">
          {title}
        </h2>

        {subtitle && (
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {subtitle}
          </p>
        )}

        {/* Subtle Solar Divider Line */}
        <div
          aria-hidden="true"
          className="mx-auto mt-5 flex items-center justify-center gap-2"
        >
          <span className="h-px w-14 bg-gradient-to-r from-transparent to-amber-500/50" />
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]" />
          <span className="h-px w-14 bg-gradient-to-l from-transparent to-amber-500/50" />
        </div>
      </div>

      {/* ---------------- 1-ROW 4-COLUMN PORTRAIT STORY STRIP ---------------- */}
      <div className="relative z-10 mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleStories.map((story, idx) => {
            const storyKey = story.id || idx;
            const isRevealed = activeId === storyKey;

            return (
              <article
                key={storyKey}
                tabIndex={0}
                role="button"
                aria-expanded={isRevealed}
                aria-label={`Read scholarship story from ${story.name}`}
                onClick={() => handleCardToggle(storyKey)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleCardToggle(storyKey);
                  }
                }}
                className={`group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-2xl border bg-slate-900 shadow-lg transition-all duration-300 focus:outline-none lg:aspect-[4/5] ${
                  isRevealed
                    ? "border-amber-400/70 ring-2 ring-amber-400/30"
                    : "border-border/80 hover:border-amber-400/60 hover:shadow-2xl"
                }`}
              >
                {/* Portrait Photo */}
                <Image
                  src={story.image}
                  alt={story.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className={`object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 group-focus-visible:scale-105 ${
                    isRevealed ? "scale-105" : "scale-100"
                  }`}
                />

                {/* Resting Bottom Vignette so White Name is Always Crisp */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent transition-opacity duration-500"
                />

                {/* Hover / Active Dark Slate Backdrop Overlay for Quote Readability */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-slate-950/85 backdrop-blur-[3px] transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 ${
                    isRevealed ? "opacity-100" : "opacity-0"
                  }`}
                />

                {/* Top Orbital Scholar Tag */}
                {story.scholarshipTag && (
                  <div className="absolute inset-x-4 top-4 z-20 flex justify-center">
                    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-400/35 bg-slate-950/75 px-3 py-1 text-[10px] font-semibold tracking-wider text-amber-300 uppercase backdrop-blur-md">
                      <Orbit className="h-3 w-3 shrink-0 text-amber-400" />
                      <span className="truncate">{story.scholarshipTag}</span>
                    </span>
                  </div>
                )}

                {/* Center Story Quote Overlay */}
                <div
                  className={`absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:px-6 ${
                    isRevealed
                      ? "translate-y-0 opacity-100"
                      : "translate-y-4 opacity-0"
                  }`}
                >
                  <Quote className="mb-2.5 h-5 w-5 text-amber-400" />
                  <p className="line-clamp-7 text-xs leading-relaxed font-medium text-slate-100 sm:text-[13px]">
                    “{story.quote}”
                  </p>
                </div>

                {/* Bottom Recipient Name & Programme Line */}
                <div className="absolute inset-x-4 bottom-5 z-20 text-center">
                  <h3 className="text-base font-extrabold tracking-wider text-white uppercase drop-shadow-sm transition-colors duration-300 group-hover:text-amber-300 sm:text-lg">
                    {story.name}
                  </h3>

                  {story.program && (
                    <p className="mt-1 text-[11px] font-medium text-slate-300/95">
                      {story.program}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Route Link Button */}
        <div className="mt-10 flex justify-center">
          <Button
            asChild
            variant="outline"
            size="lg"
            className="rounded-full border-amber-500/40 bg-card/85 px-8 font-semibold text-foreground shadow-sm backdrop-blur-md transition-all hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400"
          >
            <Link href={viewAllLink} className="inline-flex items-center gap-2">
              <span>{viewAllLabel}</span>
              <ArrowRight className="h-4 w-4 text-amber-500" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
