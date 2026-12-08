import type { Metadata } from "next";
import EsgStudioWorkbench from "@/components/EsgStudioWorkbench";
import { getCanonicalUrl } from "@/lib/canonical-registry";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Studio Data Keberlanjutan, Inventarisasi Karbon & Pelaporan ESG | Zadit",
  description:
    "Kalkulator emisi Gas Rumah Kaca Scope 1 dan 2 berstandar GHG Protocol, matriks kesiapan 38 indikator lintas standar (GRI, POJK 51/SEOJK 16, IFRS S1/S2, ASEDG), serta layanan penyusunan laporan keberlanjutan dan ekstraksi panel data ESG.",
  alternates: {
    canonical: getCanonicalUrl("/esg-studio/"),
  },
  openGraph: {
    title: "Studio Data Keberlanjutan, Inventarisasi Karbon & Pelaporan ESG | Zadit",
    description:
      "Perhitungan emisi Scope 1 dan 2 multi-wilayah, pemetaan silang 38 indikator ESG, penyusunan laporan keberlanjutan, dan tabulasi panel data ESG berjejak halaman sumber.",
    url: getCanonicalUrl("/esg-studio/"),
    siteName: "Muhammad Khoiruzzadittaqwa (Zadit)",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "https://muhzadit.pages.dev/og-dokumen-bisnis.jpg",
        width: 1200,
        height: 630,
        alt: "Studio Data Keberlanjutan, Inventarisasi Karbon & Pelaporan ESG - Muhammad Khoiruzzadittaqwa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Studio Data Keberlanjutan, Inventarisasi Karbon & Pelaporan ESG | Zadit",
    description:
      "Kalkulator emisi Scope 1-2 multi-grid, matriks kesiapan 38 indikator GRI / POJK 51 / IFRS S2 / ASEDG, dan penyusunan laporan keberlanjutan.",
    images: ["https://muhzadit.pages.dev/og-dokumen-bisnis.jpg"],
  },
};

export default function EsgStudioPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Studio Data Keberlanjutan, Inventarisasi Karbon & Pelaporan ESG",
    description:
      "Layanan perhitungan inventori emisi karbon Scope 1 dan 2 (GHG Protocol), penyusunan Laporan Keberlanjutan (GRI, POJK 51/SEOJK 16, IFRS S1/S2, ASEDG), serta ekstraksi dataset panel ESG multi-tahun.",
    provider: {
      "@type": "Person",
      name: "Muhammad Khoiruzzadittaqwa",
      alternateName: "Zadit",
      url: "https://muhzadit.pages.dev/",
    },
    areaServed: ["ID", "SG", "MY", "Global"],
    serviceType: [
      "Sustainability Report Data Compilation & Authoring",
      "GHG Protocol Scope 1 and Scope 2 Carbon Inventory",
      "Multi-Year Listed ESG Panel Data Extraction",
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EsgStudioWorkbench />
    </>
  );
}
