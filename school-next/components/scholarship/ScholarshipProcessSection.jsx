"use client";

import * as React from "react";
import { ChevronDown, HelpCircle, Orbit } from "lucide-react";
import { defaultScholarshipsPageData } from "@/lib/scholarshipsFallbackData";

export default function ScholarshipProcessSection({
  processSteps = defaultScholarshipsPageData.processSteps,
  faqs = defaultScholarshipsPageData.faqs,
}) {
  const [openFaqId, setOpenFaqId] = React.useState(faqs?.[0]?.id || "faq-1");

  const safeSteps =
    Array.isArray(processSteps) && processSteps.length > 0
      ? processSteps
      : defaultScholarshipsPageData.processSteps;

  const safeFaqs =
    Array.isArray(faqs) && faqs.length > 0
      ? faqs
      : defaultScholarshipsPageData.faqs;

  return (
    <section className="relative z-20 border-t border-border/60 bg-background py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 4-Step Application Orbit */}
        <div className="text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <Orbit className="h-3.5 w-3.5" />
            <span>Application Roadmap</span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            How to Apply for a Scholarship
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {safeSteps.map((item, idx) => (
            <div
              key={item.step || idx}
              className="relative rounded-2xl border border-border/80 bg-card/85 p-6 shadow-xs transition-all hover:border-amber-500/45"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/15 font-mono text-xs font-extrabold text-amber-600 dark:text-amber-400">
                {item.step}
              </span>
              <h3 className="mt-4 text-base font-bold text-foreground">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* FAQ Accordion */}
        <div className="mx-auto mt-20 max-w-3xl">
          <div className="mb-8 text-center">
            <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Financial Aid & Renewal Policy</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {safeFaqs.map((faq, idx) => {
              const key = faq.id || idx;
              const isOpen = openFaqId === key;
              return (
                <div
                  key={key}
                  className="overflow-hidden rounded-2xl border border-border/80 bg-card/85 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : key)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-foreground transition-colors hover:text-amber-600 sm:text-base dark:hover:text-amber-400"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-amber-500 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-border/50 px-5 pt-3 pb-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
