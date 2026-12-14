import {
  Inter,
  Plus_Jakarta_Sans,
  DM_Sans,
  Manrope,
  Outfit,
} from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

const FONT_MAP = {
  "Plus Jakarta Sans": plusJakarta.className,
  Inter: inter.className,
  "DM Sans": dmSans.className,
  Manrope: manrope.className,
  Outfit: outfit.className,
};

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const API_BASE_URL = RAW_API_BASE.endsWith("/api")
  ? RAW_API_BASE
  : `${RAW_API_BASE}/api`;

async function getGlobalSettings() {
  try {
    const res = await fetch(`${API_BASE_URL}/settings`, {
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
  const settings = await getGlobalSettings();
  const institutionName = settings?.institutionName || "Academic Portal";
  const metaTitle =
    settings?.seo?.metaTitle || `${institutionName} | Admissions & Programs`;
  const metaDescription =
    settings?.seo?.metaDescription ||
    "Explore accredited degree programs, merit scholarships, campus events, and admissions.";
  const ogImageUrl = settings?.seo?.ogImageUrl || "";
  const faviconUrl = settings?.faviconUrl || "";

  return {
    title: {
      default: metaTitle,
      template: `%s | ${institutionName}`,
    },
    description: metaDescription,
    ...(faviconUrl
      ? {
          icons: {
            icon: faviconUrl,
            apple: faviconUrl,
          },
        }
      : {}),
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      siteName: institutionName,
      ...(ogImageUrl ? { images: [{ url: ogImageUrl }] } : {}),
    },
  };
}

export default async function RootLayout({ children }) {
  const settings = await getGlobalSettings();

  const accentColor = settings?.theme?.accentColor || "#f59e0b";
  const selectedFont = settings?.theme?.fontFamily || "Plus Jakarta Sans";
  const defaultTheme = settings?.theme?.defaultMode || "system";
  const activeFontClass = FONT_MAP[selectedFont] || plusJakarta.className;

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${activeFontClass} min-h-screen antialiased`}
        style={{
          "--brand-accent": accentColor,
        }}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme={defaultTheme}
          enableSystem
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
