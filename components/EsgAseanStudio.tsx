"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  Globe2,
  Layers,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  ESG_SERVICE_TIERS,
  GRID_REGIONS,
  SCOPE_1_FUELS,
  SEDG_V2_DISCLOSURES,
  type SedgPillar,
  type SedgTier,
} from "@/lib/esg-asean-data";

type Lang = "en" | "id";
type TabKey = "calculator" | "readiness" | "services";

const DEFAULT_READY_CODES = [
  "SEDG-E01",
  "SEDG-E02",
  "SEDG-E03",
  "SEDG-S01",
  "SEDG-G01",
];

function sanitizePositive(val: string): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return num;
}

export default function EsgAseanStudio() {
  const [lang, setLang] = useState<Lang>("en");
  const [activeTab, setActiveTab] = useState<TabKey>("calculator");

  // Calculator state
  const [companyName, setCompanyName] = useState("Sample Operations Sdn Bhd");
  const [gridKey, setGridKey] = useState("MY_PENINSULAR");
  const [kwh, setKwh] = useState<number>(120000);
  const [diesel, setDiesel] = useState<number>(8500);
  const [petrol, setPetrol] = useState<number>(3200);
  const [lpg, setLpg] = useState<number>(0);
  const [naturalGas, setNaturalGas] = useState<number>(0);
  const [waterM3, setWaterM3] = useState<number>(1800);
  const [employees, setEmployees] = useState<number>(45);
  const [revenueMillions, setRevenueMillions] = useState<number>(12);

  // Readiness checklist state
  const [readySet, setReadySet] = useState<Set<string>>(
    () => new Set(DEFAULT_READY_CODES)
  );
  const [tierFilter, setTierFilter] = useState<"ALL" | SedgTier>("ALL");
  const [pillarFilter, setPillarFilter] = useState<"ALL" | SedgPillar>("ALL");

  const selectedGrid = useMemo(
    () => GRID_REGIONS.find((g) => g.key === gridKey) ?? GRID_REGIONS[0],
    [gridKey]
  );

  const calc = useMemo(() => {
    const fuelActivities: Record<string, number> = {
      diesel,
      petrol,
      lpg,
      naturalGas,
    };
    const fuelBreakdown = SCOPE_1_FUELS.map((f) => {
      const act = fuelActivities[f.key] ?? 0;
      const kg = act * f.factorKgPerUnit;
      return {
        ...f,
        activity: act,
        tCo2e: kg / 1000,
      };
    });

    const scope1T = fuelBreakdown.reduce((acc, row) => acc + row.tCo2e, 0);
    const scope2T = (kwh * selectedGrid.factorKgPerKwh) / 1000;
    const totalT = scope1T + scope2T;
    const safeEmp = employees >= 1 ? employees : 1;
    const perEmployee = totalT / safeEmp;
    const perMillionRev = revenueMillions > 0 ? totalT / revenueMillions : null;
    const scope1Pct = totalT > 0 ? (scope1T / totalT) * 100 : 0;
    const scope2Pct = totalT > 0 ? (scope2T / totalT) * 100 : 0;

    return {
      fuelBreakdown,
      scope1T,
      scope2T,
      totalT,
      perEmployee,
      perMillionRev,
      scope1Pct,
      scope2Pct,
    };
  }, [diesel, petrol, lpg, naturalGas, kwh, selectedGrid, employees, revenueMillions]);

  const readiness = useMemo(() => {
    const tiers: SedgTier[] = ["Basic", "Intermediate", "Advanced"];
    const byTier = Object.fromEntries(
      tiers.map((t) => {
        const items = SEDG_V2_DISCLOSURES.filter((d) => d.tier === t);
        const ready = items.filter((d) => readySet.has(d.code)).length;
        const pct = items.length > 0 ? (ready / items.length) * 100 : 0;
        return [t, { ready, total: items.length, pct }];
      })
    ) as Record<SedgTier, { ready: number; total: number; pct: number }>;

    const readyTotal = SEDG_V2_DISCLOSURES.filter((d) => readySet.has(d.code)).length;
    const overallPct = (readyTotal / SEDG_V2_DISCLOSURES.length) * 100;

    const filtered = SEDG_V2_DISCLOSURES.filter((d) => {
      if (tierFilter !== "ALL" && d.tier !== tierFilter) return false;
      if (pillarFilter !== "ALL" && d.pillar !== pillarFilter) return false;
      return true;
    });

    const priorityGaps = SEDG_V2_DISCLOSURES.filter(
      (d) => d.tier === "Basic" && !readySet.has(d.code)
    );

    return { byTier, readyTotal, overallPct, filtered, priorityGaps };
  }, [readySet, tierFilter, pillarFilter]);

  function toggleDisclosure(code: string) {
    setReadySet((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  function exportCsvSummary() {
    const rows = [
      ["Field", "Value", "Unit / Notes"],
      ["Company", companyName, "Client-side estimate only"],
      ["Grid Region", selectedGrid.labelEn, selectedGrid.key],
      ["Grid Emission Factor", selectedGrid.factorKgPerKwh.toFixed(3), "kg CO2e/kWh"],
      ["Electricity", kwh.toFixed(2), "kWh/year"],
      ["Diesel", diesel.toFixed(2), "Liters/year"],
      ["Petrol", petrol.toFixed(2), "Liters/year"],
      ["LPG", lpg.toFixed(2), "kg/year"],
      ["Natural Gas", naturalGas.toFixed(2), "m3/year"],
      ["Water Usage", waterM3.toFixed(2), "m3/year"],
      ["Scope 1 Emissions", calc.scope1T.toFixed(4), "tCO2e"],
      ["Scope 2 Emissions", calc.scope2T.toFixed(4), "tCO2e"],
      ["Total Scope 1 + 2", calc.totalT.toFixed(4), "tCO2e"],
      ["Intensity per Employee", calc.perEmployee.toFixed(4), "tCO2e/employee"],
      [
        "SEDG v2 Readiness",
        `${readiness.readyTotal}/38 (${readiness.overallPct.toFixed(1)}%)`,
        `Basic: ${readiness.byTier.Basic.ready}/${readiness.byTier.Basic.total}`,
      ],
    ];
    const csvContent = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "asean_esg_scope12_sedg_v2_estimate.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const currencyLabel = selectedGrid.country === "Malaysia" ? "MYR" : "IDR";
  const waMessage = encodeURIComponent(
    lang === "en"
      ? `Hi Zadit, I used the ASEAN ESG Studio. Grid: ${selectedGrid.labelEn}, Est. Scope 1+2: ${calc.totalT.toFixed(2)} tCO2e, SEDG v2 Readiness: ${readiness.readyTotal}/38 (${readiness.overallPct.toFixed(0)}%). I would like to discuss ESG reporting support.`
      : `Salam Zadit, saya sudah semak ASEAN ESG Studio. Grid: ${selectedGrid.labelId}, Anggaran Skop 1+2: ${calc.totalT.toFixed(2)} tCO2e, Kesiapan SEDG v2: ${readiness.readyTotal}/38 (${readiness.overallPct.toFixed(0)}%). Saya mahu bincang skop laporan ESG syarikat.`
  );
  const waHref = `https://wa.me/6282316363177?text=${waMessage}`;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Toolbar: Tabs + Bilingual Switch */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("calculator")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === "calculator"
                ? "bg-emerald-700 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>{lang === "en" ? "Scope 1-2 Estimator" : "Kalkulator Skop 1-2"}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("readiness")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === "readiness"
                ? "bg-emerald-700 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>
              {lang === "en" ? "SEDG v2 (38 Disclosures)" : "Semakan SEDG v2 (38 Butir)"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("services")}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === "services"
                ? "bg-emerald-700 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{lang === "en" ? "B2B Scope & Pricing" : "Skop & Harga B2B"}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <Globe2 className="w-4 h-4 text-slate-500" />
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                lang === "en" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("id")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                lang === "id" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              MY / ID
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: SCOPE 1 & 2 CARBON ESTIMATOR */}
      {activeTab === "calculator" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {lang === "en"
                    ? "Operational Activity Inputs (Annual)"
                    : "Input Data Operasi Tahunan"}
                </h2>
                <p className="text-xs text-slate-500">
                  {lang === "en"
                    ? "Runs 100% locally in your browser. Zero data uploaded to external servers."
                    : "Diproses 100% di pelayar anda. Tiada data syarikat dimuat naik ke pelayan luar."}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                Client-Side
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "en" ? "Company / Entity Name (for CSV Export)" : "Nama Syarikat (untuk Eksport CSV)"}
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "en"
                    ? "Electricity Grid Region (Official Location-Based GEF)"
                    : "Wilayah Grid Elektrik (Faktor Pelepasan Rasmi)"}
                </label>
                <select
                  value={gridKey}
                  onChange={(e) => setGridKey(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {GRID_REGIONS.map((g) => (
                    <option key={g.key} value={g.key}>
                      {lang === "en" ? g.labelEn : g.labelId} ({g.factorKgPerKwh.toFixed(3)} kg CO2e/kWh)
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-slate-500">{selectedGrid.source}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "en" ? "Purchased Electricity (kWh / year)" : "Penggunaan Elektrik (kWh / tahun)"}
                </label>
                <input
                  type="number"
                  min={0}
                  value={kwh}
                  onChange={(e) => setKwh(sanitizePositive(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "en" ? "Water Consumption (m3 / year)" : "Penggunaan Air (m3 / tahun)"}
                </label>
                <input
                  type="number"
                  min={0}
                  value={waterM3}
                  onChange={(e) => setWaterM3(sanitizePositive(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "en" ? "Diesel (Liters / year)" : "Diesel / Solar (Liter / tahun)"}
                </label>
                <input
                  type="number"
                  min={0}
                  value={diesel}
                  onChange={(e) => setDiesel(sanitizePositive(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "en" ? "Petrol (Liters / year)" : "Petrol / Bensin (Liter / tahun)"}
                </label>
                <input
                  type="number"
                  min={0}
                  value={petrol}
                  onChange={(e) => setPetrol(sanitizePositive(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "en" ? "LPG (kg / year)" : "Gas LPG (kg / tahun)"}
                </label>
                <input
                  type="number"
                  min={0}
                  value={lpg}
                  onChange={(e) => setLpg(sanitizePositive(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "en" ? "Natural Gas (m3 / year)" : "Gas Asli (m3 / tahun)"}
                </label>
                <input
                  type="number"
                  min={0}
                  value={naturalGas}
                  onChange={(e) => setNaturalGas(sanitizePositive(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "en" ? "Workforce Headcount" : "Jumlah Pekerja"}
                </label>
                <input
                  type="number"
                  min={1}
                  value={employees}
                  onChange={(e) => setEmployees(Math.max(1, sanitizePositive(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {lang === "en"
                    ? `Annual Revenue (Million ${currencyLabel})`
                    : `Hasil Tahunan (Juta ${currencyLabel})`}
                </label>
                <input
                  type="number"
                  min={0}
                  value={revenueMillions}
                  onChange={(e) => setRevenueMillions(sanitizePositive(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>
          </div>

          {/* Right Results */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  {lang === "en" ? "Combined Carbon Footprint" : "Jumlah Jejak Karbon"}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                  GHG Protocol
                </span>
              </div>

              <div>
                <div className="text-4xl font-extrabold tracking-tight">
                  {calc.totalT.toFixed(2)}{" "}
                  <span className="text-lg font-medium text-slate-300">tCO2e</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {lang === "en" ? selectedGrid.labelEn : selectedGrid.labelId} ({selectedGrid.factorKgPerKwh.toFixed(3)} kg CO2e/kWh)
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800/80 rounded-xl p-3">
                  <div className="text-xs text-slate-400">Scope 1 (Direct Fuel)</div>
                  <div className="text-lg font-bold text-white mt-0.5">
                    {calc.scope1T.toFixed(2)} tCO2e
                  </div>
                  <div className="text-[11px] text-emerald-300">
                    {calc.scope1Pct.toFixed(1)}%
                  </div>
                </div>
                <div className="bg-slate-800/80 rounded-xl p-3">
                  <div className="text-xs text-slate-400">Scope 2 (Grid Power)</div>
                  <div className="text-lg font-bold text-white mt-0.5">
                    {calc.scope2T.toFixed(2)} tCO2e
                  </div>
                  <div className="text-[11px] text-teal-300">
                    {calc.scope2Pct.toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Share Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Scope 1 vs Scope 2 Mix</span>
                  <span>
                    {calc.scope1Pct.toFixed(0)}% / {calc.scope2Pct.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden flex">
                  <div
                    className="bg-amber-400 h-full"
                    style={{ width: `${Math.min(100, calc.scope1Pct)}%` }}
                  />
                  <div
                    className="bg-emerald-400 h-full"
                    style={{ width: `${Math.min(100, calc.scope2Pct)}%` }}
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block">
                    {lang === "en" ? "Intensity / Employee" : "Intensiti / Pekerja"}
                  </span>
                  <span className="font-semibold text-white">
                    {calc.perEmployee.toFixed(2)} tCO2e
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">
                    {lang === "en"
                      ? `Intensity / M ${currencyLabel}`
                      : `Intensiti / Juta ${currencyLabel}`}
                  </span>
                  <span className="font-semibold text-white">
                    {calc.perMillionRev !== null
                      ? `${calc.perMillionRev.toFixed(2)} tCO2e`
                      : "N/A"}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={exportCsvSummary}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{lang === "en" ? "Export CSV Summary" : "Eksport Ringkasan CSV"}</span>
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{lang === "en" ? "Discuss ESG Report" : "Bincang Laporan ESG"}</span>
                </a>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {lang === "en"
                  ? "Need a full 4-sheet Excel audit workbook and board-ready SEDG v2 PDF report from raw utility bills and HR logs? Switch to the B2B Scope tab or message directly."
                  : "Perlukan buku kerja Excel 4 helaian dan Laporan PDF SEDG v2 lengkap daripada bil utiliti serta log HR mentah? Semak tab Skop B2B atau hubungi terus."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SEDG V2 38-DISCLOSURE READINESS CHECK */}
      {activeTab === "readiness" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <div className="text-xs font-semibold text-slate-500">
                {lang === "en" ? "OVERALL SEDG v2" : "KESELURUHAN SEDG v2"}
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                {readiness.readyTotal} / 38
              </div>
              <div className="text-xs text-emerald-700 font-semibold">
                {readiness.overallPct.toFixed(1)}% {lang === "en" ? "ready" : "sedia"}
              </div>
            </div>
            {(["Basic", "Intermediate", "Advanced"] as SedgTier[]).map((t) => {
              const b = readiness.byTier[t];
              return (
                <div key={t} className="bg-white border border-slate-200 rounded-2xl p-4">
                  <div className="text-xs font-semibold text-slate-500 uppercase">{t} Tier</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">
                    {b.ready} / {b.total}
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${b.pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(["ALL", "Basic", "Intermediate", "Advanced"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setTierFilter(tier)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      tierFilter === tier
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {(["ALL", "E", "S", "G"] as const).map((pillar) => (
                  <button
                    key={pillar}
                    type="button"
                    onClick={() => setPillarFilter(pillar)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      pillarFilter === pillar
                        ? "bg-emerald-700 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {pillar === "ALL" ? "All Pillars" : `Pillar ${pillar}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto pr-1">
              {readiness.filtered.map((item) => {
                const checked = readySet.has(item.code);
                return (
                  <label
                    key={item.code}
                    className="flex items-start gap-3 py-3 cursor-pointer hover:bg-slate-50 px-2 rounded-lg transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDisclosure(item.code)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {item.code}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">
                          {item.tier}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-800">
                          {item.pillar} : {item.topic}
                        </span>
                        <span className="text-[11px] text-slate-400">{item.griMapping}</span>
                      </div>
                      <div className="text-sm font-medium text-slate-800 mt-1">
                        {lang === "en" ? item.titleEn : item.titleId}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {lang === "en" ? "Evidence:" : "Bukti:"} {item.evidenceExamples}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {readiness.priorityGaps.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                <ShieldAlert className="w-4 h-4" />
                <span>
                  {lang === "en"
                    ? `Priority Basic-Tier Gaps Remaining (${readiness.priorityGaps.length})`
                    : `Jurang Keutamaan Peringkat Basic (${readiness.priorityGaps.length} butir)`}
                </span>
              </div>
              <p className="text-xs text-amber-800">
                {readiness.priorityGaps
                  .slice(0, 6)
                  .map((g) => `${g.code} (${g.topic})`)
                  .join(", ")}
                {readiness.priorityGaps.length > 6 ? ", ..." : "."}
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: B2B SERVICE TIERS & HONEST BOUNDARIES */}
      {activeTab === "services" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ESG_SERVICE_TIERS.map((offer) => (
              <div
                key={offer.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <span className="inline-block px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-bold tracking-wide">
                    {lang === "en" ? offer.badgeEn : offer.badgeId}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">
                    {lang === "en" ? offer.titleEn : offer.titleId}
                  </h3>
                  <div className="text-sm font-extrabold text-emerald-700">
                    {offer.priceRange}
                  </div>
                  <div className="text-xs text-slate-500">
                    {lang === "en" ? `Turnaround: ${offer.durationEn}` : `Tempoh: ${offer.durationId}`}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {lang === "en" ? offer.summaryEn : offer.summaryId}
                  </p>
                  <ul className="space-y-2 pt-2">
                    {(lang === "en" ? offer.deliverablesEn : offer.deliverablesId).map((d) => (
                      <li key={d} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{lang === "en" ? "Request Scoping Call / Chat" : "Minta Semakan Skop"}</span>
                </a>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900">
                {lang === "en"
                  ? "Scope Clarity and Capability Boundaries"
                  : "Kejelasan Skop dan Batasan Teknikal"}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {lang === "en"
                  ? "This service covers technical ESG data mapping, GHG Scope 1-2 calculation, SEDG v2 / GRI / POJK 51 matrix alignment, narrative drafting, and executive report formatting. Where listed buyers or regulators mandate third-party statutory assurance (e.g. ISAE 3000), final verification sign-off remains the remit of licensed independent assurance auditors. Commercial database terminal pulls (Refinitiv/Bloomberg) are excluded unless provided under client enterprise licensing."
                  : "Perkhidmatan ini merangkumi pemetaan data teknikal ESG, pengiraan GRK Skop 1-2, penjajaran matriks SEDG v2 / GRI / POJK 51, penulisan naratif, serta reka letak laporan eksekutif. Sekiranya pelanggan atau pengawal selia mewajibkan pengesahan audit pihak ketiga berlesen (seperti ISAE 3000), pengesahan akhir tersebut berada di bawah bidang kuasa juruaudit bertauliah. Penarikan pangkalan data berlesen (Refinitiv/Bloomberg) tidak termasuk melainkan di bawah lesen syarikat klien sendiri."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600">
            <div className="bg-slate-100 rounded-xl p-4 flex items-center gap-3">
              <FileSpreadsheet className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>Evaluated 4-Sheet Excel + Audit Trail</span>
            </div>
            <div className="bg-slate-100 rounded-xl p-4 flex items-center gap-3">
              <Building2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>Aligned with CMM SEDG v2 &amp; ASEDG (38 Disclosures)</span>
            </div>
            <div className="bg-slate-100 rounded-xl p-4 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>Malaysia (ST 2024 GEF) &amp; Indonesia (ESDM)</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

