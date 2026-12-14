"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

export default function AdminRepeaterList({
  title,
  subtitle,
  addLabel = "Add Item",
  items = [],
  onAdd,
  onRemove,
  onMove,
  getItemTitle,
  getItemSubtitle,
  getItemThumb,
  renderBody,
  compact = false,
}) {
  const [openIndex, setOpenIndex] = React.useState(0);
  const scrollTargetIndexRef = React.useRef(null);
  const itemRefs = React.useRef([]);

  const handleAdd = () => {
    if (!onAdd) return;
    const newIndex = items.length;
    scrollTargetIndexRef.current = newIndex;
    onAdd();
    setOpenIndex(newIndex);
  };

  // DOM-only scroll after render — zero setState inside useEffect
  React.useEffect(() => {
    const targetIdx = scrollTargetIndexRef.current;
    if (targetIdx === null) return;
    scrollTargetIndexRef.current = null;

    const targetEl = itemRefs.current[targetIdx];
    if (targetEl) {
      targetEl.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [items.length]);

  return (
    <div className="space-y-4">
      {/* Header + Add Button */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          {title && (
            <h3
              className={`font-bold tracking-tight text-foreground ${
                compact
                  ? "text-xs uppercase tracking-wider text-amber-500"
                  : "text-base"
              }`}
            >
              {title} ({items.length})
            </h3>
          )}
          {subtitle && (
            <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>

        {onAdd && (
          <Button
            type="button"
            size="sm"
            onClick={handleAdd}
            className="shrink-0 cursor-pointer rounded-full bg-amber-500 px-4 text-xs font-semibold text-slate-950 shadow-xs hover:bg-amber-400"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            <span>{addLabel}</span>
          </Button>
        )}
      </div>

      {/* Items Accordion List */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 bg-background/50 p-6 text-center text-xs text-muted-foreground">
          No items yet. Click{" "}
          <span className="font-semibold text-foreground">{addLabel}</span>{" "}
          above to create one.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            const itemTitle = getItemTitle
              ? getItemTitle(item, idx)
              : `Item #${idx + 1}`;
            const itemSubtitle = getItemSubtitle
              ? getItemSubtitle(item, idx)
              : "";
            const thumb = getItemThumb ? getItemThumb(item, idx) : "";

            return (
              <div
                key={item?.id || idx}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                className="scroll-mt-24 overflow-hidden rounded-2xl border border-border/80 bg-background/70 transition-all"
              >
                {/* Accordion Row Header */}
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 text-amber-500 transition-transform duration-200 ${
                        isOpen ? "rotate-90" : ""
                      }`}
                    />

                    {thumb && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt=""
                        className="h-9 w-12 shrink-0 rounded-lg border border-border/70 object-cover"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-foreground sm:text-sm">
                        {itemTitle}
                      </p>
                      {itemSubtitle && (
                        <p className="truncate text-[11px] text-muted-foreground">
                          {itemSubtitle}
                        </p>
                      )}
                    </div>
                  </button>

                  {/* Reorder & Delete Controls */}
                  <div className="flex shrink-0 items-center gap-1">
                    {onMove && (
                      <>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === 0}
                          onClick={() => {
                            onMove(idx, idx - 1);
                            if (openIndex === idx) setOpenIndex(idx - 1);
                          }}
                          title="Move up"
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={idx === items.length - 1}
                          onClick={() => {
                            onMove(idx, idx + 1);
                            if (openIndex === idx) setOpenIndex(idx + 1);
                          }}
                          title="Move down"
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    )}

                    {onRemove && (
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => onRemove(idx)}
                        title="Delete item"
                        className="h-7 w-7 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Accordion Expanded Form Body */}
                {isOpen && renderBody && (
                  <div className="border-t border-border/70 bg-card/40 p-4 sm:p-5">
                    {renderBody(item, idx)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
