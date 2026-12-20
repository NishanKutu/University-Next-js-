"use client";

import * as React from "react";
import { motion } from "framer-motion";

export default function HeroTitleReveal({
  prefix = "",
  highlight = "",
  highlightFirst = false,
  align = "center",
  className = "",
}) {
  const prefixWords = prefix.split(" ").filter(Boolean);
  const highlightWords = highlight.split(" ").filter(Boolean);

  const justifyCls = align === "left" ? "justify-start" : "justify-center";

  const renderWords = (words, startDelay, isGradient = false) => (
    <span className={`inline-flex flex-wrap ${justifyCls} gap-x-[0.26em]`}>
      {words.map((word, idx) => (
        <span
          key={`${isGradient ? "h" : "p"}-${idx}`}
          className="inline-block overflow-hidden pb-1.5 -mb-1.5"
        >
          <motion.span
            className={`inline-block ${
              isGradient
                ? "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 bg-clip-text text-transparent dark:from-amber-300 dark:via-amber-400 dark:to-orange-400"
                : ""
            }`}
            initial={{ y: "110%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 0.58,
              delay: startDelay + idx * 0.06,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );

  return (
    <h1 className={className}>
      {highlightFirst ? (
        <>
          {highlightWords.length > 0 && renderWords(highlightWords, 0.08, true)}
          {highlightWords.length > 0 && prefixWords.length > 0 && " "}
          {prefixWords.length > 0 &&
            renderWords(
              prefixWords,
              0.08 + highlightWords.length * 0.06,
              false,
            )}
        </>
      ) : (
        <>
          {prefixWords.length > 0 && renderWords(prefixWords, 0.08, false)}
          {prefixWords.length > 0 && highlightWords.length > 0 && " "}
          {highlightWords.length > 0 &&
            renderWords(highlightWords, 0.08 + prefixWords.length * 0.06, true)}
        </>
      )}
    </h1>
  );
}
