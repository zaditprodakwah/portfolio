"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  FileText,
  Globe,
  MessageCircle,
  Scale,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ContactFooter } from "@/components/ContactFooter";
import { MobileNavDrawer } from "@/components/MobileNavDrawer";
import { MobileActionDock } from "@/components/MobileActionDock";
import { AIChatDrawer } from "@/components/AIChatDrawer";
import { DirectAnswerBox } from "@/components/DirectAnswerBox";
import { useLanguage } from "@/context/LanguageContext";
import {
  ESG_DISCLOSURE_ITEMS,
  ESG_ENGAGEMENT_TRACKS,
  GRID_EMISSION_OPTIONS,
  REVENUE_UNIT_OPTIONS,
  SCOPE_1_FUELS,
  type EsgMaturity,
  type EsgPillar,
} from "@/lib/esg-studio-data";

type TabKey = "calculator" | "matrix" | "scope";

const INITIAL_READY_CODES = [
  "ESG-E01",
  "ESG-E02",
  "ESG-E03",
  "ESG-S01",
  "ESG-G01",
];

function toNonNegative(raw: string): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

export default function EsgStudioWorkbench() {
  const { language, setLanguage } = useLanguage();
  const isId = language !== "en";

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("calculator");

  // Calculator state (neutral, universal defaults)
  const [entityLabel, setEntityLabel] = useState("");
  const [gridKey, setGridKey] = useState("ID_JAMALI");
  const [customFactor, setCustomFactor] = useState<number>(0.5);
  const [kwh, setKwh] = useState<number>(120000);
  const [diesel, setDiesel] = useState<number>(6000);
  const [petrol, setPetrol] = useState<number>(2400);
  const [lpg, setLpg] = useState<number>(0);
  const [naturalGas, setNaturalGas] = useState<number>(0);
  const [waterM3, setWaterM3] = useState<number>(1500);
  const [headcount, setHeadcount] = useState<number>(50);
  const [revenueAmount, setRevenueAmount] = useState<number>(25);
  const [revenueUnitKey, setRevenueUnitKey] = useState<string>("IDR_B");

  // Readiness matrix state
  const [readySet, setReadySet] = useState<Set<string>>(
    () => new Set(INITIAL_READY_CODES)
  );
  const [maturityFilter, setMaturityFilter] = useState<"ALL" | EsgMaturity>("ALL");
  const [pillarFilter, setPillarFilter] = useState<"ALL" | EsgPillar>("ALL");

  const selectedGrid = useMemo(
    () =>
      GRID_EMISSION_OPTIONS.find((g) => g.key === gridKey) ??
      GRID_EMISSION_OPTIONS[0],
    [gridKey]
  );

  const effectiveGridFactor =
    selectedGrid.key === "CUSTOM_GRID"
      ? customFactor
      : selectedGrid.factorKgPerKwh;

  const selectedRevUnit = useMemo(
    () =>
      REVENUE_UNIT_OPTIONS.find((u) => u.key === revenueUnitKey) ??
      REVENUE_UNIT_OPTIONS[0],
    [revenueUnitKey]
  );

  const calc = useMemo(() => {
    const quantities: Record<string, number> = {
      diesel,
      petrol,
      lpg,
      naturalGas,
    };
    const fuelRows = SCOPE_1_FUELS.map((f) => {
      const qty = quantities[f.key] ?? 0;
      const tCo2e = (qty * f.factorKgPerUnit) / 1000;
      return { ...f, qty, tCo2e };
    });

    const scope1T = fuelRows.reduce((sum, r) => sum + r.tCo2e, 0);
    const scope2T = (kwh * effectiveGridFactor) / 1000;
    const totalT = scope1T + scope2T;
    const safePeople = headcount >= 1 ? headcount : 1;
    const perPerson = totalT / safePeople;
    const perRevUnit = revenueAmount > 0 ? totalT / revenueAmount : null;
    const scope1Pct = totalT > 0 ? (scope1T / totalT) * 100 : 0;
    const scope2Pct = totalT > 0 ? (scope2T / totalT) * 100 : 0;

    return {
      fuelRows,
      scope1T,
      scope2T,
      totalT,
      perPerson,
      perRevUnit,
      scope1Pct,
      scope2Pct,
    };
  }, [
    diesel,
    petrol,
    lpg,
    naturalGas,
    kwh,
    effectiveGridFactor,
    headcount,
    revenueAmount,
  ]);

  const matrixStats = useMemo(() => {
    const levels: EsgMaturity[] = ["Core", "Operational", "Advanced"];
    const byLevel = Object.fromEntries(
      levels.map((lvl) => {
        const subset = ESG_DISCLOSURE_ITEMS.filter((i) => i.maturity === lvl);
        const ready = subset.filter((i) => readySet.has(i.code)).length;
        const pct = subset.length > 0 ? (ready / subset.length) * 100 : 0;
        return [lvl, { ready, total: subset.length, pct }];
      })
    ) as Record<EsgMaturity, { ready: number; total: number; pct: number }>;

    const readyTotal = ESG_DISCLOSURE_ITEMS.filter((i) =>
      readySet.has(i.code)
    ).length;
    const overallPct = (readyTotal / ESG_DISCLOSURE_ITEMS.length) * 100;

    const visibleItems = ESG_DISCLOSURE_ITEMS.filter((i) => {
      if (maturityFilter !== "ALL" && i.maturity !== maturityFilter) return false;
      if (pillarFilter !== "ALL" && i.pillar !== pillarFilter) return false;
      return true;
    });

    const coreGaps = ESG_DISCLOSURE_ITEMS.filter(
      (i) => i.maturity === "Core" && !readySet.has(i.code)
    );

    return { byLevel, readyTotal, overallPct, visibleItems, coreGaps };
  }, [readySet, maturityFilter, pillarFilter]);

  function toggleItem(code: string) {
    setReadySet((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  function downloadCsv() {
    const entityOut =
      entityLabel.trim() ||
      (isId ? "Fasilitas Operasional" : "Operational Facility");
    const gridName = isId ? selectedGrid.labelId : selectedGrid.labelEn;
    const revUnitName = isId ? selectedRevUnit.labelId : selectedRevUnit.labelEn;
    const rows = [
      ["Parameter", "Value", "Unit / Reference"],
      ["Entity / Facility", entityOut, "Internal Estimate"],
      ["Grid System", gridName, `${effectiveGridFactor.toFixed(3)} kg CO2e/kWh`],
      ["Purchased Electricity", kwh.toFixed(2), "kWh/year"],
      ["Diesel", diesel.toFixed(2), "Liters/year"],
      ["Gasoline / Petrol", petrol.toFixed(2), "Liters/year"],
      ["LPG", lpg.toFixed(2), "kg/year"],
      ["Natural Gas", naturalGas.toFixed(2), "m3/year"],
      ["Water Consumption", waterM3.toFixed(2), "m3/year"],
      ["Scope 1 Direct Emissions", calc.scope1T.toFixed(4), "tCO2e"],
      ["Scope 2 Indirect Emissions", calc.scope2T.toFixed(4), "tCO2e"],
      ["Total Scope 1 + Scope 2", calc.totalT.toFixed(4), "tCO2e"],
      ["Emissions per Person", calc.perPerson.toFixed(4), "tCO2e/person"],
      [
        `Emissions per ${revUnitName}`,
        calc.perRevUnit !== null ? calc.perRevUnit.toFixed(4) : "N/A",
        `tCO2e / ${revUnitName}`,
      ],
      [
        "38-Indicator Readiness",
        `${matrixStats.readyTotal}/38 (${matrixStats.overallPct.toFixed(1)}%)`,
        `Core: ${matrixStats.byLevel.Core.ready}/${matrixStats.byLevel.Core.total}`,
      ],
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ringkasan_inventori_karbon_dan_esg.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const maturityLabel = (lvl: EsgMaturity) => {
    if (!isId) return lvl;
    if (lvl === "Core") return "Dasar";
    if (lvl === "Operational") return "Menengah";
    return "Lanjutan";
  };

  const waText = encodeURIComponent(
    isId
      ? `Halo Zadit, saya meninjau Studio Data ESG di muhzadit.pages.dev/esg-studio/. Estimasi awal Scope 1+2: ${calc.totalT.toFixed(2)} tCO2e (${selectedGrid.labelId}), kesiapan indikator: ${matrixStats.readyTotal}/38. Saya ingin mendiskusikan kebutuhan pengolahan data atau penyusunan laporan keberlanjutan.`
      : `Hello Zadit, I reviewed the ESG Data Studio at muhzadit.pages.dev/esg-studio/. Preliminary Scope 1+2 estimate: ${calc.totalT.toFixed(2)} tCO2e (${selectedGrid.labelEn}), indicator readiness: ${matrixStats.readyTotal}/38. I would like to discuss ESG data compilation or sustainability reporting.`
  );
  const waUrl = `https://wa.me/6282316363177?text=${waText}`;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#FAF9F6] text-[#141416]">
      <Navbar
        onOpenChat={() => setIsChatOpen(true)}
        onOpenMenu={() => setIsMenuOpen(true)}
      />

      <main className="flex-1 pt-28 pb-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Breadcrumb & Language Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/layanan/"
              className="inline-flex items-center gap-2 text-xs font-mono font-bold text-teal-800 hover:text-teal-950 uppercase tracking-wider transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                {isId ? "Kembali ke Katalog Layanan" : "Back to Service Directory"}
              </span>
            </Link>

            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5">
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <button
                type="button"
                onClick={() => setLanguage("id")}
                className={`px-2 py-0.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                  isId
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`px-2 py-0.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                  !isId
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Left-Aligned Authoritative Editorial Header */}
          <header className="max-w-4xl space-y-4">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-teal-800">
              {isId
                ? "GRI 2021 · POJK 51 / SEOJK 16 · IFRS S1/S2 · GHG Protocol · ASEDG"
                : "GRI 2021 · IFRS S1/S2 · GHG Protocol · POJK 51 · ASEDG"}
            </div>
            <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-slate-900 tracking-tight leading-tight">
              {isId
                ? "Studio Data Keberlanjutan, Inventarisasi Karbon & Pelaporan ESG"
                : "Sustainability Data, Carbon Inventory & ESG Reporting Studio"}
            </h1>
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-sans max-w-3xl">
              {isId
                ? "Ubah tagihan energi, catatan operasional, dan dokumen SDM menjadi perhitungan emisi Scope 1 dan 2 yang tertelusur, matriks kepatuhan lintas standar, maupun tabulasi panel data ESG multi-tahun lengkap dengan rujukan halaman sumber."
                : "Turn raw utility bills, operational logs, and HR records into traceable Scope 1 and 2 emissions ledgers, cross-standard disclosure matrices, or page-verified multi-year ESG panel datasets."}
            </p>
          </header>

          {/* Direct Answer BLUF */}
          <DirectAnswerBox
            lang={isId ? "id" : "en"}
            title={
              isId
                ? "Tiga Kegunaan Utama Meja Kerja Data ESG Ini"
                : "Three Core Capabilities of This ESG Workbench"
            }
            summary={
              isId
                ? "Dirancang untuk tim keberlanjutan perusahaan, pemasok rantai pasok industri, maupun peneliti pasar modal yang membutuhkan angka terverifikasi, bukan sekadar narasi permukaan."
                : "Built for corporate sustainability teams, industrial supply-chain vendors, and capital-market researchers who require auditable figures rather than surface-level narratives."
            }
            takeaways={
              isId
                ? [
                    "Perhitungan Emisi Scope 1 & 2 Multi-Wilayah: Mendukung grid ketenagalistrikan Indonesia (ESDM), regional Asia Tenggara, hingga input faktor emisi kustom untuk yurisdiksi mana pun.",
                    "Pemetaan Silang 38 Indikator Inti: Satu daftar periksa yang langsung menyelaraskan butir GRI Standards, POJK 51 / SEOJK 16, IFRS S1/S2, dan panduan rantai pasok ASEDG.",
                    "Keterlacakan Sumber Penuh: Setiap angka emisi, konsumsi air, dan rasio intensitas ditautkan kembali ke dokumen tagihan atau halaman laporan resmi.",
                  ]
                : [
                    "Multi-Region Scope 1 & 2 Accounting: Supports official Indonesian grids, regional Southeast Asian utilities, plus custom grid emission factors for any jurisdiction worldwide.",
                    "38-Indicator Cross-Standard Mapping: A unified readiness checklist harmonizing GRI Standards, IFRS S1/S2, POJK 51 / SEOJK 16, and ASEDG supply-chain disclosures.",
                    "Complete Source Traceability: Every emission figure, water metric, and intensity ratio links directly back to primary utility invoices or exact report pages.",
                  ]
            }
          />

          {/* Interactive Workbench Container */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-8">
            {/* Workbench Navigation Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("calculator")}
                  className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                    activeTab === "calculator"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>
                    {isId
                      ? "1. Kalkulator Karbon Scope 1 & 2"
                      : "1. Scope 1 & 2 Carbon Calculator"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("matrix")}
                  className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                    activeTab === "matrix"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <ClipboardList className="w-4 h-4" />
                  <span>
                    {isId
                      ? "2. Matriks 38 Indikator ESG"
                      : "2. 38-Indicator ESG Matrix"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("scope")}
                  className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                    activeTab === "scope"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Scale className="w-4 h-4" />
                  <span>
                    {isId
                      ? "3. Ruang Lingkup & Serah Terima"
                      : "3. Engagement Scope & Deliverables"}
                  </span>
                </button>
              </div>

              <span className="text-xs font-mono text-slate-500">
                {isId
                  ? `Kesiapan terpilih: ${matrixStats.readyTotal}/38 indikator`
                  : `Selected readiness: ${matrixStats.readyTotal}/38 indicators`}
              </span>
            </div>

            {/* TAB 1: UNIVERSAL CARBON CALCULATOR */}
            {activeTab === "calculator" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* 7-Column Input Form */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="space-y-1">
                    <h2 className="text-lg sm:text-xl font-heading font-bold text-slate-900">
                      {isId
                        ? "Data Aktivitas Energi & Operasional Tahunan"
                        : "Annual Energy & Operational Activity Inputs"}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {isId
                        ? "Masukkan pemakaian listrik dan bahan bakar selama 12 bulan untuk menghitung estimasi emisi gas rumah kaca berdasarkan GHG Protocol."
                        : "Enter 12-month electricity and fuel quantities to compute location-based greenhouse gas emissions under the GHG Protocol."}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {isId
                          ? "Nama Unit / Organisasi (Opsional, untuk label ekspor CSV)"
                          : "Facility / Organization Name (Optional, for CSV label)"}
                      </label>
                      <input
                        type="text"
                        value={entityLabel}
                        placeholder={
                          isId
                            ? "Contoh: Pabrik Cikarang / Kantor Pusat"
                            : "e.g. Main Manufacturing Plant / Head Office"
                        }
                        onChange={(e) => setEntityLabel(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {isId
                          ? "Sistem Grid Kelistrikan (Scope 2 Location-Based)"
                          : "Electricity Grid System (Location-Based Scope 2)"}
                      </label>
                      <select
                        value={gridKey}
                        onChange={(e) => setGridKey(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                      >
                        <optgroup
                          label={
                            isId
                              ? "Indonesia (Acuan Kementerian ESDM)"
                              : "Indonesia (ESDM Official Grids)"
                          }
                        >
                          {GRID_EMISSION_OPTIONS.filter(
                            (g) => g.regionGroup === "Indonesia"
                          ).map((g) => (
                            <option key={g.key} value={g.key}>
                              {isId ? g.labelId : g.labelEn} ({g.factorKgPerKwh.toFixed(3)} kg CO2e/kWh)
                            </option>
                          ))}
                        </optgroup>
                        <optgroup
                          label={
                            isId
                              ? "Regional Asia Tenggara"
                              : "Southeast Asia Regional Grids"
                          }
                        >
                          {GRID_EMISSION_OPTIONS.filter(
                            (g) => g.regionGroup === "Regional"
                          ).map((g) => (
                            <option key={g.key} value={g.key}>
                              {isId ? g.labelId : g.labelEn} ({g.factorKgPerKwh.toFixed(3)} kg CO2e/kWh)
                            </option>
                          ))}
                        </optgroup>
                        <optgroup
                          label={
                            isId ? "Yurisdiksi Lain / Kustom" : "Other Jurisdiction / Custom"
                          }
                        >
                          {GRID_EMISSION_OPTIONS.filter(
                            (g) => g.regionGroup === "Custom"
                          ).map((g) => (
                            <option key={g.key} value={g.key}>
                              {isId ? g.labelId : g.labelEn}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                      <p className="mt-1.5 text-xs text-slate-500">
                        {isId ? selectedGrid.sourceId : selectedGrid.sourceEn}
                      </p>
                    </div>

                    {selectedGrid.key === "CUSTOM_GRID" && (
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-teal-800 mb-1.5">
                          {isId
                            ? "Faktor Emisi Grid Kustom (kg CO2e per kWh)"
                            : "Custom Grid Emission Factor (kg CO2e per kWh)"}
                        </label>
                        <input
                          type="number"
                          step="0.001"
                          min={0}
                          value={customFactor}
                          onChange={(e) =>
                            setCustomFactor(toNonNegative(e.target.value))
                          }
                          className="w-full px-3.5 py-2.5 rounded-2xl border border-teal-600 bg-teal-50/30 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {isId
                          ? "Konsumsi Listrik (kWh / tahun)"
                          : "Purchased Electricity (kWh / year)"}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={kwh}
                        onChange={(e) => setKwh(toNonNegative(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {isId
                          ? "Pemakaian Air Bersih (m3 / tahun)"
                          : "Water Withdrawal (m3 / year)"}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={waterM3}
                        onChange={(e) => setWaterM3(toNonNegative(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {isId
                          ? "Solar / Diesel (Liter / tahun)"
                          : "Diesel / Gas Oil (Liters / year)"}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={diesel}
                        onChange={(e) => setDiesel(toNonNegative(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {isId
                          ? "Bensin Operasional (Liter / tahun)"
                          : "Gasoline / Petrol (Liters / year)"}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={petrol}
                        onChange={(e) => setPetrol(toNonNegative(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {isId ? "Gas LPG (kg / tahun)" : "LPG (kg / year)"}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={lpg}
                        onChange={(e) => setLpg(toNonNegative(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {isId
                          ? "Gas Alam Pipa (m3 / tahun)"
                          : "Piped Natural Gas (m3 / year)"}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={naturalGas}
                        onChange={(e) =>
                          setNaturalGas(toNonNegative(e.target.value))
                        }
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {isId ? "Jumlah Tenaga Kerja" : "Total Workforce Headcount"}
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={headcount}
                        onChange={(e) =>
                          setHeadcount(Math.max(1, toNonNegative(e.target.value)))
                        }
                        className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {isId
                          ? "Pendapatan Tahunan (Denominator Intensitas)"
                          : "Annual Revenue (Intensity Denominator)"}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min={0}
                          value={revenueAmount}
                          onChange={(e) =>
                            setRevenueAmount(toNonNegative(e.target.value))
                          }
                          className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-teal-700"
                        />
                        <select
                          value={revenueUnitKey}
                          onChange={(e) => setRevenueUnitKey(e.target.value)}
                          className="px-2.5 py-2.5 rounded-2xl border border-slate-300 text-xs font-mono bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-700"
                        >
                          {REVENUE_UNIT_OPTIONS.map((u) => (
                            <option key={u.key} value={u.key}>
                              {isId ? u.labelId : u.labelEn}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5-Column Calculation Ledger */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                      <span className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400">
                        {isId
                          ? "Ringkasan Emisi Scope 1 + 2"
                          : "Combined Scope 1 + 2 Ledger"}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        {effectiveGridFactor.toFixed(3)} kg/kWh
                      </span>
                    </div>

                    <div>
                      <div className="text-4xl font-heading font-extrabold tracking-tight">
                        {calc.totalT.toFixed(2)}{" "}
                        <span className="text-base font-mono font-normal text-slate-300">
                          tCO2e
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        {isId ? selectedGrid.labelId : selectedGrid.labelEn}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-slate-800/80 p-4 space-y-1">
                        <span className="text-xs text-slate-400 block">
                          {isId ? "Scope 1 (Bahan Bakar)" : "Scope 1 (Direct Fuel)"}
                        </span>
                        <span className="text-lg font-mono font-bold text-white block">
                          {calc.scope1T.toFixed(2)} tCO2e
                        </span>
                        <span className="text-xs font-mono text-amber-400">
                          {calc.scope1Pct.toFixed(1)}%
                        </span>
                      </div>
                      <div className="rounded-2xl bg-slate-800/80 p-4 space-y-1">
                        <span className="text-xs text-slate-400 block">
                          {isId ? "Scope 2 (Kelistrikan)" : "Scope 2 (Grid Power)"}
                        </span>
                        <span className="text-lg font-mono font-bold text-white block">
                          {calc.scope2T.toFixed(2)} tCO2e
                        </span>
                        <span className="text-xs font-mono text-teal-400">
                          {calc.scope2Pct.toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    {/* Proportional Bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-mono text-slate-300">
                        <span>
                          {isId ? "Proporsi Sumber Emisi" : "Emissions Share"}
                        </span>
                        <span>
                          {calc.scope1Pct.toFixed(0)}% / {calc.scope2Pct.toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden flex">
                        <div
                          className="bg-amber-500 h-full"
                          style={{ width: `${Math.min(100, calc.scope1Pct)}%` }}
                        />
                        <div
                          className="bg-teal-500 h-full"
                          style={{ width: `${Math.min(100, calc.scope2Pct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="border-t border-slate-800 pt-4 grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block">
                          {isId ? "Intensitas per Pekerja" : "Intensity per Person"}
                        </span>
                        <span className="font-mono font-bold text-white text-sm">
                          {calc.perPerson.toFixed(2)} tCO2e
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">
                          {isId
                            ? `Intensitas / ${selectedRevUnit.labelId}`
                            : `Intensity / ${selectedRevUnit.labelEn}`}
                        </span>
                        <span className="font-mono font-bold text-white text-sm">
                          {calc.perRevUnit !== null
                            ? `${calc.perRevUnit.toFixed(2)} tCO2e`
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-5 space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="button"
                        onClick={downloadCsv}
                        className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>
                          {isId ? "Unduh Ringkasan CSV" : "Download CSV Ledger"}
                        </span>
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 px-4 py-2.5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>
                          {isId ? "Diskusikan Kebutuhan" : "Discuss Requirements"}
                        </span>
                      </a>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isId
                        ? "Butuh kompilasi tagihan multi-cabang menjadi buku kerja Excel siap audit atau naskah Laporan Keberlanjutan utuh? Lihat rincian serah terima pada tab ke-3."
                        : "Need multi-site utility bills compiled into an audit-ready Excel workbook or full Sustainability Report? Review deliverable specifications in Tab 3."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: 38-INDICATOR CROSS-FRAMEWORK MATRIX */}
            {activeTab === "matrix" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-5">
                    <div className="text-xs font-mono font-bold uppercase text-slate-500">
                      {isId ? "TOTAL KESIAPAN" : "OVERALL READINESS"}
                    </div>
                    <div className="text-3xl font-heading font-extrabold text-slate-900 mt-1">
                      {matrixStats.readyTotal} / 38
                    </div>
                    <div className="text-xs font-mono font-semibold text-teal-700 mt-1">
                      {matrixStats.overallPct.toFixed(1)}%{" "}
                      {isId ? "terdokumentasi" : "documented"}
                    </div>
                  </div>

                  {(["Core", "Operational", "Advanced"] as EsgMaturity[]).map(
                    (lvl) => {
                      const st = matrixStats.byLevel[lvl];
                      return (
                        <div
                          key={lvl}
                          className="rounded-2xl border border-slate-200 bg-white p-5"
                        >
                          <div className="text-xs font-mono font-bold uppercase text-slate-500">
                            {maturityLabel(lvl)}
                          </div>
                          <div className="text-2xl font-heading font-extrabold text-slate-900 mt-1">
                            {st.ready} / {st.total}
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
                            <div
                              className="h-full bg-teal-700 rounded-full"
                              style={{ width: `${st.pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(["ALL", "Core", "Operational", "Advanced"] as const).map(
                      (lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setMaturityFilter(lvl)}
                          className={`px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-colors cursor-pointer ${
                            maturityFilter === lvl
                              ? "bg-slate-900 text-white"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {lvl === "ALL"
                            ? isId
                              ? "Semua Tahap (38)"
                              : "All Stages (38)"
                            : maturityLabel(lvl)}
                        </button>
                      )
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(["ALL", "E", "S", "G"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPillarFilter(p)}
                        className={`px-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-colors cursor-pointer ${
                          pillarFilter === p
                            ? "bg-teal-700 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {p === "ALL"
                          ? isId
                            ? "Semua Pilar"
                            : "All Pillars"
                          : isId
                          ? `Pilar ${p}`
                          : `Pillar ${p}`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Checklist Rows */}
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl max-h-[540px] overflow-y-auto">
                  {matrixStats.visibleItems.map((item) => {
                    const checked = readySet.has(item.code);
                    return (
                      <label
                        key={item.code}
                        className="flex items-start gap-3.5 p-4 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleItem(item.code)}
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-900">
                              {item.code}
                            </span>
                            <span className="px-2 py-0.5 rounded-lg text-[11px] font-mono font-semibold bg-slate-100 text-slate-700">
                              {maturityLabel(item.maturity)}
                            </span>
                            <span className="px-2 py-0.5 rounded-lg text-[11px] font-semibold bg-teal-50 text-teal-800">
                              {item.pillar} · {isId ? item.topicId : item.topicEn}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              {item.standardsRef}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-slate-900">
                            {isId ? item.titleId : item.titleEn}
                          </div>
                          <div className="text-xs text-slate-600">
                            {isId ? "Bukti sumber: " : "Source evidence: "}
                            {isId ? item.evidenceId : item.evidenceEn}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {matrixStats.coreGaps.length > 0 && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-1.5">
                    <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-900">
                      {isId
                        ? `Indikator Dasar yang Belum Terdokumentasi (${matrixStats.coreGaps.length} Butir)`
                        : `Undocumented Core Indicators (${matrixStats.coreGaps.length} Items)`}
                    </div>
                    <p className="text-xs text-amber-900 leading-relaxed">
                      {matrixStats.coreGaps
                        .slice(0, 7)
                        .map(
                          (g) =>
                            `${g.code} (${isId ? g.topicId : g.topicEn})`
                        )
                        .join(", ")}
                      {matrixStats.coreGaps.length > 7 ? ", ..." : "."}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: ASYMMETRIC ENGAGEMENT LEDGER (NO 3-CARD SAAS PRICING SLOP) */}
            {activeTab === "scope" && (
              <div className="space-y-8">
                <div className="max-w-3xl space-y-2">
                  <h2 className="text-xl sm:text-2xl font-heading font-bold text-slate-900">
                    {isId
                      ? "Jalur Kerja Sama & Spesifikasi Berkas Serah Terima"
                      : "Engagement Tracks & Deliverable Specifications"}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isId
                      ? "Setiap penugasan disesuaikan dengan ketersediaan data awal, kerangka pelaporan tujuan, serta jumlah unit operasi atau entitas yang dianalisis."
                      : "Each engagement is scoped around baseline data availability, target disclosure standards, and the number of facilities or listed entities covered."}
                  </p>
                </div>

                <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
                  {ESG_ENGAGEMENT_TRACKS.map((row) => (
                    <div
                      key={row.id}
                      className="p-6 bg-white grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                    >
                      <div className="lg:col-span-4 space-y-2">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-teal-800 block">
                          {row.standards}
                        </span>
                        <h3 className="text-base sm:text-lg font-heading font-bold text-slate-900">
                          {isId ? row.trackId : row.trackEn}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {isId ? row.useCaseId : row.useCaseEn}
                        </p>
                      </div>

                      <div className="lg:col-span-5 space-y-2">
                        <span className="text-xs font-semibold text-slate-900 block">
                          {isId ? "Luaran yang Diterima:" : "Key Deliverables:"}
                        </span>
                        <ul className="space-y-2">
                          {(isId ? row.deliverablesId : row.deliverablesEn).map(
                            (d) => (
                              <li
                                key={d}
                                className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
                                <span>{d}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>

                      <div className="lg:col-span-3 rounded-2xl bg-[#FAF9F6] border border-slate-200 p-4 space-y-2">
                        <div>
                          <span className="text-[11px] font-mono uppercase text-slate-500 block">
                            {isId ? "Estimasi Waktu" : "Turnaround"}
                          </span>
                          <span className="text-xs font-semibold text-slate-900">
                            {isId ? row.timelineId : row.timelineEn}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] font-mono uppercase text-slate-500 block">
                            {isId ? "Acuan Investasi" : "Indicative Fee"}
                          </span>
                          <span className="text-xs font-mono font-bold text-teal-800">
                            {isId ? row.investmentId : row.investmentEn}
                          </span>
                        </div>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 w-full px-3.5 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <span>
                            {isId ? "Konsultasikan Ruang Lingkup" : "Scope This Track"}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Calm Methodological Governance Note */}
                <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-teal-700/10 text-teal-800 flex items-center justify-center shrink-0">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-heading font-bold text-slate-900">
                        {isId
                          ? "Standar Akuntabilitas & Batas Peran"
                          : "Accountability & Role Demarcation"}
                      </h4>
                      <span className="text-xs font-mono text-slate-500">
                        {isId ? "Dokumentasi Siap Telaah" : "Audit-Ready Documentation"}
                      </span>
                    </div>
                  </div>
                  <p className="md:col-span-8 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {isId
                      ? "Pendampingan berfokus pada penataan data teknis, perhitungan inventori gas rumah kaca, penyelarasan matriks standar (GRI, POJK 51/SEOJK 16, IFRS S1/S2, ASEDG), serta penyusunan dokumen laporan. Apabila regulator bursa atau pemberi kerja mensyaratkan pernyataan verifikasi independen (external assurance berstandar ISAE 3000 atau AA1000AS), buku kerja dan jejak sumber yang disusun siap diserahkan kepada lembaga assurance tersertifikasi."
                      : "Engagements focus on technical data structuring, greenhouse gas inventory accounting, cross-framework alignment (GRI, IFRS S1/S2, POJK 51, ASEDG), and report authoring. Where exchanges or enterprise buyers mandate formal third-party assurance (ISAE 3000 or AA1000AS), the compiled workbooks and source trails are structured for direct handover to accredited assurance providers."}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Bottom Cross-Link to Complementary Practice Corridors */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link
              href="/layanan/analisis-geospasial-lingkungan/"
              className="group bg-white border border-slate-200 hover:border-teal-700 rounded-2xl p-6 flex items-start justify-between gap-4 transition-colors"
            >
              <div className="space-y-1.5">
                <span className="text-xs font-mono font-bold uppercase text-teal-800">
                  {isId ? "Integrasi Spasial & Karbon" : "Spatial & Carbon Integration"}
                </span>
                <h3 className="text-base font-heading font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                  {isId
                    ? "Analisis Geospasial, Citra Satelit & Cadangan Karbon Tegakan"
                    : "Geospatial Analysis, Satellite SAR & Canopy Carbon Inventory"}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {isId
                    ? "Pelengkap kajian biodiversitas, kesesuaian lahan, serta estimasi serapan karbon berbasis penginderaan jauh dan alometri ilmiah."
                    : "Complementary spatial modeling for land-use risk, flood exposure, and allometric tree carbon sequestration."}
                </p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-teal-700 shrink-0 mt-1" />
            </Link>

            <Link
              href="/solusi/document-data-studio/"
              className="group bg-white border border-slate-200 hover:border-teal-700 rounded-2xl p-6 flex items-start justify-between gap-4 transition-colors"
            >
              <div className="space-y-1.5">
                <span className="text-xs font-mono font-bold uppercase text-teal-800">
                  {isId ? "Tata Kelola Dokumen & Data" : "Document & Data Engineering"}
                </span>
                <h3 className="text-base font-heading font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                  {isId
                    ? "Rekonstruksi Laporan Eksekutif & Normalisasi Dataset"
                    : "Executive Report Reconstruction & Dataset Normalization"}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {isId
                    ? "Penataan dokumen korporasi, ekstraksi tabel laporan tahunan PDF bervolume besar, dan otomasi buku kerja pelaporan rutin."
                    : "High-precision tabular PDF extraction, multi-year spreadsheet normalization, and publication-grade corporate layouting."}
                </p>
              </div>
              <FileText className="w-5 h-5 text-slate-400 group-hover:text-teal-700 shrink-0 mt-1" />
            </Link>
          </section>
        </div>
      </main>

      <ContactFooter />

      <MobileNavDrawer
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        lang={isId ? "id" : "en"}
      />
      <MobileActionDock onOpenMenu={() => setIsMenuOpen(true)} />
      <AIChatDrawer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}

