import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, FileSpreadsheet, Globe2, ShieldCheck } from "lucide-react";
import EsgAseanStudio from "@/components/EsgAseanStudio";
import { getCanonicalUrl } from "@/lib/canonical-registry";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "ASEAN Corporate ESG & SEDG v2 Studio (Malaysia & Indonesia) | Zadit",
  description:
    "Client-side Scope 1-2 GHG carbon estimator, 38-point Capital Markets Malaysia SEDG v2 / ASEDG readiness checklist, and technical ESG reporting workspace for ASEAN SMEs.",
  alternates: {
    canonical: getCanonicalUrl("/esg-studio/"),
  },
  openGraph: {
    title: "ASEAN Corporate ESG & SEDG v2 Studio | Muhammad Khoiruzzadittaqwa",
    description:
      "Calculate Scope 1-2 carbon footprints using official Suruhanjaya Tenaga (MY) and ESDM (ID) grid factors and assess SEDG v2 38-disclosure readiness.",
    url: getCanonicalUrl("/esg-studio/"),
    siteName: "Muhammad Khoiruzzadittaqwa (Zadit)",
    locale: "en_US",
    type: "website",
  },
};

export default function EsgStudioPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "ASEAN Corporate ESG Data & Reporting Studio",
    description:
      "Technical ESG data compilation, Scope 1-2 greenhouse gas accounting, and SEDG v2 / GRI / POJK 51 corporate sustainability reporting support.",
    provider: {
      "@type": "Person",
      name: "Muhammad Khoiruzzadittaqwa",
      alternateName: "Zadit",
    },
    areaServed: ["Malaysia", "Indonesia", "ASEAN"],
    serviceType: [
      "Corporate ESG Readiness Assessment (SEDG v2 / ASEDG)",
      "Scope 1 and Scope 2 GHG Carbon Inventory",
      "Sustainability Report Data Mapping and Editorial Layout",
    ],
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Top Navigation */}
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between text-xs font-semibold text-slate-600">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 hover:text-emerald-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>muhzadit.pages.dev</span>
        </Link>
        <Link href="/layanan/" className="hover:text-emerald-700 transition-colors">
          Layanan B2B Lainnya
        </Link>
      </nav>

      {/* Hero Header */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-4 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
          <Globe2 className="w-3.5 h-3.5" />
          <span>Malaysia SEDG v2 (38 Disclosures) • ASEDG • GRI • POJK 51</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-tight">
          ASEAN Corporate ESG &amp; Scope 1-2 Reporting Studio
        </h1>

        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Estimate Scope 1 and Scope 2 emissions with official Malaysia (Suruhanjaya Tenaga) and Indonesia (ESDM) grid factors, score your 38-point SEDG v2 supply-chain readiness, and structure audit-ready corporate ESG reports.
        </p>
      </header>

      {/* Interactive Client-Side Studio */}
      <EsgAseanStudio />

      {/* Methodology & Proof Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Official Regional Grid Factors</h2>
              <p className="text-xs text-slate-600 mt-1">
                Separates Peninsular Malaysia (0.740), Sabah (0.539), Sarawak (0.199), and Indonesia regional grids cleanly.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FileSpreadsheet className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Full Source Provenance</h2>
              <p className="text-xs text-slate-600 mt-1">
                Every emission figure, HR count, and policy indicator traces directly back to utility invoices and HR logs.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Zero Server Retention</h2>
              <p className="text-xs text-slate-600 mt-1">
                All interactive calculations execute strictly inside your browser session with zero third-party data storage.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

