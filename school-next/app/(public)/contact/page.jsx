import { buildJsonLd, buildPageMetadata, fetchSeoContext } from "@/lib/seo";
import ContactFormSection from "@/components/contact/ContactFormSection";
import ContactMapSection from "@/components/contact/ContactMapSection";
import { defaultContactData } from "@/lib/contactFallbackData";

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

async function getContactPageData() {
  try {
    const res = await fetch(`${API_BASE_URL}/pages/contact`, {
      cache: "no-store",
    });
    if (!res.ok) return {};
    const json = await res.json();
    return json?.data || json || {};
  } catch {
    return {};
  }
}

export async function generateMetadata() {
  return buildPageMetadata("contact", {
    title: "Admissions & Contact",
    description:
      "Connect with the admissions desk, explore campus coordinates, and submit inquiries for upcoming intakes and scholarships.",
    path: "/contact",
  });
}

export default async function ContactPage() {
  const [data, seoContext] = await Promise.all([
    getContactPageData(),
    fetchSeoContext("contact"),
  ]);

  const jsonLd = buildJsonLd(
    { ...seoContext.pageSeo, ...(data?.seo || {}) },
    {},
    seoContext.settings,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="relative bg-transparent">
        <ContactFormSection
          header={data?.header || defaultContactData.header}
          contactChannels={
            data?.contactChannels || defaultContactData.contactChannels
          }
          quickTopics={data?.quickTopics || defaultContactData.quickTopics}
          formConfig={data?.formConfig || defaultContactData.formConfig}
          formFields={data?.formFields || defaultContactData.formFields}
        />

        <ContactMapSection
          mapConfig={data?.mapConfig || defaultContactData.mapConfig}
        />
      </div>
    </>
  );
}
