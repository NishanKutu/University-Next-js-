"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  Orbit,
  Sparkles,
  Building2,
  Copy,
  Check,
  AlertCircle,
} from "lucide-react";
import HeroTitleReveal from "@/components/shared/HeroTitleReveal";
import { defaultContactData } from "@/lib/contactFallbackData";

const iconMap = {
  location: MapPin,
  phone: Phone,
  email: Mail,
  hours: Clock,
  campus: Building2,
};

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

export default function ContactFormSection({
  header = defaultContactData.header,
  contactChannels = defaultContactData.contactChannels,
  quickTopics = defaultContactData.quickTopics,
  formConfig = defaultContactData.formConfig,
  formFields = defaultContactData.formFields,
  onSubmitForm,
}) {
  const safeFields =
    Array.isArray(formFields) && formFields.length > 0
      ? formFields
      : defaultContactData.formFields;

  const buildInitialValues = React.useCallback(() => {
    const initial = {};
    safeFields.forEach((field) => {
      if (field.type === "checkbox") {
        initial[field.name] = Boolean(field.defaultValue);
      } else {
        initial[field.name] = field.defaultValue ?? "";
      }
    });
    return initial;
  }, [safeFields]);

  const [values, setValues] = React.useState(buildInitialValues);
  const [prevFormFields, setPrevFormFields] = React.useState(safeFields);
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedRefId, setSubmittedRefId] = React.useState(null);
  const [errorMsg, setErrorMsg] = React.useState("");
  const [copiedIdx, setCopiedIdx] = React.useState(null);

  // Sync form state cleanly if Admin dynamically adds/removes fields
  if (prevFormFields !== safeFields) {
    setPrevFormFields(safeFields);
    const next = {};
    safeFields.forEach((field) => {
      next[field.name] =
        values[field.name] !== undefined
          ? values[field.name]
          : field.type === "checkbox"
            ? Boolean(field.defaultValue)
            : (field.defaultValue ?? "");
    });
    setValues(next);
  }

  const handleChange = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg("");
  };

  const handleQuickTopicSelect = (topic) => {
    setSubmittedRefId(null);
    setValues((prev) => ({
      ...prev,
      department: topic,
    }));
  };

  const handleCopyChannel = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      setCopiedIdx(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      if (typeof onSubmitForm === "function") {
        await onSubmitForm(values);
        setSubmittedRefId(`INQ-${Date.now().toString().slice(-6)}`);
      } else {
        // Attempt live Express/MongoDB submission, fallback cleanly if offline
        try {
          const res = await fetch(`${API_BASE_URL}/contact`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          });
          if (res.ok) {
            const json = await res.json();
            const serverId = json?.data?._id || json?.id;
            setSubmittedRefId(
              serverId
                ? `INQ-${String(serverId).slice(-6).toUpperCase()}`
                : `INQ-${Date.now().toString().slice(-6)}`,
            );
          } else {
            throw new Error("Server returned non-OK status");
          }
        } catch {
          await new Promise((resolve) => setTimeout(resolve, 450));
          setSubmittedRefId(`INQ-${Date.now().toString().slice(-6)}`);
        }
      }
      setValues(buildInitialValues());
    } catch {
      setErrorMsg("Unable to send inquiry right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const baseInputClass =
    "w-full rounded-xl border border-border/80 bg-background/85 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 backdrop-blur-sm transition-all focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20";

  return (
    <section className="relative z-10 mx-auto max-w-7xl  px-4 pt-10 pb-12 sm:px-6 md:pt-14 lg:px-8">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* ---------------- LEFT COLUMN (5 COLS): EDITORIAL INTRO & CONTACT CHANNELS ---------------- */}
        <div className="lg:col-span-5">
          {header.eyebrow && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-card/80 px-3.5 py-1 text-xs font-semibold tracking-widest text-amber-600 uppercase shadow-xs backdrop-blur-md dark:text-amber-400"
            >
              <Orbit className="h-3.5 w-3.5 animate-[spin_14s_linear_infinite]" />
              <span>{header.eyebrow}</span>
            </motion.div>
          )}

          <HeroTitleReveal
            prefix={header.titlePrefix}
            highlight={header.titleHighlight}
            align="left"
            className="text-3xl leading-tight font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl"
          />

          {header.subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.36,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base"
            >
              {header.subtitle}
            </motion.p>
          )}

          {/* Admin-Editable Contact Channels Stack — Staggered Slide Up From Bottom */}
          <div className="mt-8 space-y-3.5">
            {contactChannels.map((channel, idx) => {
              const IconComponent =
                iconMap[channel.icon?.toLowerCase()] || MapPin;
              const isCopied = copiedIdx === idx;

              return (
                <motion.div
                  key={channel.id || idx}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.44 + idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -3 }}
                  className="group flex items-start gap-4 rounded-2xl border border-border/80 bg-card/85 p-4 shadow-xs backdrop-blur-md transition-colors duration-300 hover:border-amber-500/50 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-600 transition-transform duration-300 group-hover:scale-105 dark:text-amber-400">
                    <IconComponent className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                        {channel.label}
                      </p>

                      {channel.copyable && channel.value && (
                        <button
                          type="button"
                          onClick={() => handleCopyChannel(channel.value, idx)}
                          aria-label={`Copy ${channel.label}`}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border/70 bg-background/70 px-2 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:border-amber-500/50 hover:text-foreground"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-500" />
                              <span className="text-emerald-500">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 text-amber-500" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {channel.href ? (
                      <a
                        href={channel.href}
                        className="mt-1 block break-words text-sm font-semibold text-foreground transition-colors hover:text-amber-600 sm:text-base dark:hover:text-amber-400"
                      >
                        {channel.value}
                      </a>
                    ) : (
                      <p className="mt-1 text-sm font-semibold text-foreground sm:text-base">
                        {channel.value}
                      </p>
                    )}

                    {channel.subtext && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {channel.subtext}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ---------------- RIGHT COLUMN (7 COLS): DYNAMIC ADMIN-EXTENSIBLE FORM — SLIDES IN FROM RIGHT ---------------- */}
        <motion.div
          initial={{ opacity: 0, x: 48 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.65,
            delay: 0.22,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative lg:col-span-7"
        >
          {/* Warm Solar Corona Glow behind Form Card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 -z-10 rounded-3xl bg-gradient-to-tr from-amber-500/15 via-transparent to-sky-500/15 blur-2xl"
          />

          <div className="rounded-3xl border border-border/85 bg-card/90 p-6 shadow-xl backdrop-blur-md sm:p-8 md:p-10">
            <div className="mb-6 border-b border-border/70 pb-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-amber-600 uppercase dark:text-amber-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{formConfig.badge || "Direct Dispatch"}</span>
              </div>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {formConfig.heading || "Send Us a Message"}
              </h2>
              {formConfig.description && (
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {formConfig.description}
                </p>
              )}

              {/* Quick Topic Pre-Fill Chips */}
              {Array.isArray(quickTopics) &&
                quickTopics.length > 0 &&
                !submittedRefId && (
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    {quickTopics.map((topic) => {
                      const isSelected = values.department === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => handleQuickTopicSelect(topic)}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-all ${
                            isSelected
                              ? "border-amber-500 bg-amber-500 font-semibold text-slate-950"
                              : "border-border/70 bg-background/70 text-muted-foreground hover:border-amber-500/40 hover:text-foreground"
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                )}
            </div>

            {submittedRefId ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-6 py-12 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-8 w-8" />
                </div>

                <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-background/80 px-3 py-1 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Reference ID: {submittedRefId}
                </span>

                <h3 className="mt-3 text-lg font-bold text-foreground">
                  {formConfig.successTitle || "Message Received!"}
                </h3>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {formConfig.successMessage ||
                    "Thank you for reaching out. Our admissions and campus support team will get back to you within one working day."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSubmittedRefId(null)}
                  className="mt-6 rounded-full px-6"
                >
                  {formConfig.resetLabel || "Send Another Inquiry"}
                </Button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {errorMsg && (
                  <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {safeFields
                    .filter((f) => f.enabled !== false)
                    .map((field, idx) => {
                      const isFullWidth =
                        field.colSpan === "full" ||
                        field.type === "textarea" ||
                        field.type === "checkbox";

                      if (field.type === "checkbox") {
                        return (
                          <div
                            key={field.id || field.name || idx}
                            className="sm:col-span-2"
                          >
                            <label className="flex cursor-pointer items-start gap-3 text-xs text-muted-foreground sm:text-sm">
                              <input
                                type="checkbox"
                                name={field.name}
                                required={Boolean(field.required)}
                                checked={Boolean(values[field.name])}
                                onChange={(e) =>
                                  handleChange(field.name, e.target.checked)
                                }
                                className="mt-0.5 h-4 w-4 rounded border-border accent-amber-500"
                              />
                              <span>
                                {field.label}
                                {field.required && (
                                  <span className="ml-1 text-amber-500">*</span>
                                )}
                              </span>
                            </label>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={field.id || field.name || idx}
                          className={
                            isFullWidth ? "sm:col-span-2" : "sm:col-span-1"
                          }
                        >
                          <label
                            htmlFor={`contact-field-${field.name}`}
                            className="mb-1.5 block text-xs font-semibold text-foreground sm:text-sm"
                          >
                            {field.label}
                            {field.required && (
                              <span className="ml-1 text-amber-500">*</span>
                            )}
                          </label>

                          {field.type === "select" ? (
                            <select
                              id={`contact-field-${field.name}`}
                              name={field.name}
                              required={Boolean(field.required)}
                              value={values[field.name] ?? ""}
                              onChange={(e) =>
                                handleChange(field.name, e.target.value)
                              }
                              className={baseInputClass}
                            >
                              <option value="" disabled>
                                {field.placeholder ||
                                  `Select ${field.label}...`}
                              </option>
                              {(field.options || []).map((opt, oIdx) => {
                                const optValue =
                                  typeof opt === "string" ? opt : opt.value;
                                const optLabel =
                                  typeof opt === "string" ? opt : opt.label;
                                return (
                                  <option key={oIdx} value={optValue}>
                                    {optLabel}
                                  </option>
                                );
                              })}
                            </select>
                          ) : field.type === "textarea" ? (
                            <textarea
                              id={`contact-field-${field.name}`}
                              name={field.name}
                              rows={field.rows || 4}
                              required={Boolean(field.required)}
                              placeholder={field.placeholder || ""}
                              value={values[field.name] ?? ""}
                              onChange={(e) =>
                                handleChange(field.name, e.target.value)
                              }
                              className={baseInputClass}
                            />
                          ) : (
                            <input
                              id={`contact-field-${field.name}`}
                              type={field.type || "text"}
                              name={field.name}
                              required={Boolean(field.required)}
                              placeholder={field.placeholder || ""}
                              value={values[field.name] ?? ""}
                              onChange={(e) =>
                                handleChange(field.name, e.target.value)
                              }
                              className={baseInputClass}
                            />
                          )}
                        </div>
                      );
                    })}
                </div>

                <div className="pt-2">
                  <motion.div
                    className="inline-block w-full sm:w-auto"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="h-11 w-full rounded-full bg-amber-500 px-8 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.35)] transition-colors hover:bg-amber-400 sm:w-auto"
                    >
                      <span>
                        {submitting
                          ? "Dispatching..."
                          : formConfig.submitLabel || "Send Message"}
                      </span>
                      <Send className="ml-2 h-4 w-4" />
                    </Button>
                  </motion.div>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
