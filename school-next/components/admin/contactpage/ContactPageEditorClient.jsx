"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ContactChannelsEditor,
  ContactFormBuilderEditor,
  ContactMapEditor,
  ContactInquiriesInbox,
} from "@/components/admin/contactpage/ContactSectionEditors";
import { defaultContactData } from "@/lib/contactFallbackData";
import {
  Save,
  RotateCcw,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
} from "lucide-react";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

function getAuthHeaders(includeJson = false) {
  const token =
    typeof window !== "undefined"
      ? window.localStorage.getItem("institutional_admin_token")
      : null;
  return {
    ...(includeJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

const TABS = [
  { id: "channels", label: "1. Header & Channels" },
  { id: "form", label: "2. Inquiry Form & Chips" },
  { id: "map", label: "3. Campus Map & Landmarks" },
  { id: "inbox", label: "4. Admissions Inbox" },
];

export default function ContactPageEditorClient({
  initialData = {},
  initialInquiries = [],
  defaultTab = "channels",
}) {
  const buildMergedState = React.useCallback(
    (raw = {}) => ({
      header: { ...defaultContactData.header, ...(raw.header || {}) },
      contactChannels: Array.isArray(raw.contactChannels)
        ? raw.contactChannels
        : defaultContactData.contactChannels,
      quickTopics: Array.isArray(raw.quickTopics)
        ? raw.quickTopics
        : defaultContactData.quickTopics,
      formConfig: {
        ...defaultContactData.formConfig,
        ...(raw.formConfig || {}),
      },
      formFields: Array.isArray(raw.formFields)
        ? raw.formFields
        : defaultContactData.formFields,
      mapConfig: {
        ...defaultContactData.mapConfig,
        ...(raw.mapConfig || {}),
      },
    }),
    [],
  );

  const [formData, setFormData] = React.useState(() =>
    buildMergedState(initialData),
  );
  const [activeTab, setActiveTab] = React.useState(defaultTab);
  const [saving, setSaving] = React.useState(false);
  const [saveBanner, setSaveBanner] = React.useState("");

  // Admissions Inbox State
  const [inquiries, setInquiries] = React.useState(initialInquiries);
  const [loadingInbox, setLoadingInbox] = React.useState(false);

  const fetchInquiries = React.useCallback(async (silent = false) => {
    if (!silent) setLoadingInbox(true);
    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        headers: getAuthHeaders(false),
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        const list = Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
            ? json.data
            : [];
        setInquiries(list);
      }
    } catch {
      if (!silent) setInquiries([]);
    } finally {
      if (!silent) setLoadingInbox(false);
    }
  }, []);

  React.useEffect(() => {
    if (activeTab !== "inbox") return;

    const initialTimer = setTimeout(() => {
      void fetchInquiries(false);
    }, 0);

    const interval = setInterval(() => {
      void fetchInquiries(true);
    }, 5000);

    const handleFocus = () => {
      void fetchInquiries(true);
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [activeTab, fetchInquiries]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  const handleStatusChange = async (id, status) => {
    setInquiries((prev) =>
      prev.map((item) => (item._id === id ? { ...item, status } : item)),
    );
    try {
      await fetch(`${API_BASE_URL}/contact/${id}`, {
        method: "PATCH",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ status }),
      });
      window.dispatchEvent(new Event("inquiries:updated"));
    } catch {
      // ignore if offline
    }
  };

  const handleDeleteInquiry = async (id) => {
    setInquiries((prev) => prev.filter((item) => item._id !== id));
    try {
      await fetch(`${API_BASE_URL}/contact/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(false),
      });
      window.dispatchEvent(new Event("inquiries:updated"));
    } catch {
      // ignore if offline
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveBanner("");
    try {
      const res = await fetch(`${API_BASE_URL}/pages/contact`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("API offline");
      setSaveBanner("Contact & Campus Map changes published to MongoDB.");
    } catch {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "institutional_cms_contact_draft",
          JSON.stringify(formData),
        );
      }
      setSaveBanner("Saved locally (connect Express backend to sync live).");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveBanner(""), 4500);
    }
  };

  const handleReset = () => {
    setFormData(buildMergedState({}));
    setSaveBanner("Reset to default institutional contact settings.");
    setTimeout(() => setSaveBanner(""), 3500);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-6 lg:flex-row lg:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-0.5 text-[11px] font-bold tracking-widest text-amber-600 uppercase dark:text-amber-400">
            <MapPin className="h-3 w-3" />
            <span>Route: /contact</span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            Contact, Campus Map & Admissions Inbox
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Customize contact channels, dynamic inquiry fields, multi-campus
            coordinates, and review student inquiries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="rounded-full text-xs"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </Button>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-full text-xs"
          >
            <Link href="/contact" target="_blank">
              <span>Preview /contact</span>
              <ArrowUpRight className="ml-1 h-3.5 w-3.5 text-amber-500" />
            </Link>
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={handleSave}
            className="rounded-full bg-amber-500 px-5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            <Save className="mr-1.5 h-3.5 w-3.5" />
            <span>{saving ? "Publishing..." : "Save & Publish"}</span>
          </Button>
        </div>
      </div>

      {saveBanner && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-border/80 bg-card/80 p-2.5">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-amber-500 text-slate-950 shadow-xs"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      <div className="rounded-3xl border border-border/80 bg-card/90 p-5 shadow-xs sm:p-7">
        {activeTab === "channels" && (
          <ContactChannelsEditor
            header={formData.header}
            channels={formData.contactChannels}
            onChangeHeader={(header) =>
              setFormData((prev) => ({ ...prev, header }))
            }
            onChangeChannels={(contactChannels) =>
              setFormData((prev) => ({ ...prev, contactChannels }))
            }
          />
        )}

        {activeTab === "form" && (
          <ContactFormBuilderEditor
            formConfig={formData.formConfig}
            quickTopics={formData.quickTopics}
            formFields={formData.formFields}
            onChangeConfig={(formConfig) =>
              setFormData((prev) => ({ ...prev, formConfig }))
            }
            onChangeQuickTopics={(quickTopics) =>
              setFormData((prev) => ({ ...prev, quickTopics }))
            }
            onChangeFields={(formFields) =>
              setFormData((prev) => ({ ...prev, formFields }))
            }
          />
        )}

        {activeTab === "map" && (
          <ContactMapEditor
            data={formData.mapConfig}
            onChange={(mapConfig) =>
              setFormData((prev) => ({ ...prev, mapConfig }))
            }
          />
        )}

        {activeTab === "inbox" && (
          <ContactInquiriesInbox
            inquiries={inquiries}
            loading={loadingInbox}
            onRefresh={() => fetchInquiries(false)}
            onStatusChange={handleStatusChange}
            onDelete={handleDeleteInquiry}
          />
        )}
      </div>
    </div>
  );
}
