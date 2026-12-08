export interface GridRegionFactor {
  key: string;
  country: "Malaysia" | "Indonesia";
  labelEn: string;
  labelId: string;
  factorKgPerKwh: number;
  referenceYear: number;
  source: string;
}

export interface FuelFactor {
  key: "diesel" | "petrol" | "lpg" | "naturalGas";
  labelEn: string;
  labelId: string;
  unitLabelEn: string;
  unitLabelId: string;
  factorKgPerUnit: number;
  source: string;
}

export type SedgPillar = "E" | "S" | "G";
export type SedgTier = "Basic" | "Intermediate" | "Advanced";

export interface SedgDisclosure {
  code: string;
  pillar: SedgPillar;
  topic: string;
  tier: SedgTier;
  titleEn: string;
  titleId: string;
  unit: string;
  griMapping: string;
  evidenceExamples: string;
}

export interface ServiceTierOffer {
  id: string;
  badgeEn: string;
  badgeId: string;
  titleEn: string;
  titleId: string;
  priceRange: string;
  durationEn: string;
  durationId: string;
  summaryEn: string;
  summaryId: string;
  deliverablesEn: string[];
  deliverablesId: string[];
}

export const GRID_REGIONS: GridRegionFactor[] = [
  {
    key: "MY_PENINSULAR",
    country: "Malaysia",
    labelEn: "Peninsular Malaysia (TNB Grid)",
    labelId: "Semenanjung Malaysia (Grid TNB)",
    factorKgPerKwh: 0.74,
    referenceYear: 2024,
    source: "Suruhanjaya Tenaga / MyEnergyStats (2024 Provisional GEF)",
  },
  {
    key: "MY_SABAH",
    country: "Malaysia",
    labelEn: "Sabah (SESB Grid)",
    labelId: "Sabah (Grid SESB)",
    factorKgPerKwh: 0.539,
    referenceYear: 2024,
    source: "Suruhanjaya Tenaga / MyEnergyStats (2024 Provisional GEF)",
  },
  {
    key: "MY_SARAWAK",
    country: "Malaysia",
    labelEn: "Sarawak (SEB Hydro Grid)",
    labelId: "Sarawak (Grid Hidro SEB)",
    factorKgPerKwh: 0.199,
    referenceYear: 2024,
    source: "Suruhanjaya Tenaga / Sarawak Energy Berhad (2024 Provisional GEF)",
  },
  {
    key: "ID_JAMALI",
    country: "Indonesia",
    labelEn: "Indonesia: Java-Madura-Bali (JAMALI)",
    labelId: "Indonesia: Jawa-Madura-Bali (JAMALI)",
    factorKgPerKwh: 0.87,
    referenceYear: 2024,
    source: "Kementerian ESDM Ditjen Ketenagalistrikan (Combined Margin Reference)",
  },
  {
    key: "ID_SUMATERA",
    country: "Indonesia",
    labelEn: "Indonesia: Sumatera Interconnected Grid",
    labelId: "Indonesia: Grid Interkoneksi Sumatera",
    factorKgPerKwh: 0.94,
    referenceYear: 2024,
    source: "Kementerian ESDM Ditjen Ketenagalistrikan (Combined Margin Reference)",
  },
  {
    key: "ID_KALIMANTAN_BARITO",
    country: "Indonesia",
    labelEn: "Indonesia: Kalimantan (Barito System)",
    labelId: "Indonesia: Kalimantan (Sistem Barito)",
    factorKgPerKwh: 1.21,
    referenceYear: 2024,
    source: "Kementerian ESDM Ditjen Ketenagalistrikan (Combined Margin Reference)",
  },
  {
    key: "ID_SULAWESI_SULSELRABAR",
    country: "Indonesia",
    labelEn: "Indonesia: Sulawesi (Sulselrabar System)",
    labelId: "Indonesia: Sulawesi (Sistem Sulselrabar)",
    factorKgPerKwh: 0.85,
    referenceYear: 2024,
    source: "Kementerian ESDM Ditjen Ketenagalistrikan (Combined Margin Reference)",
  },
];

export const SCOPE_1_FUELS: FuelFactor[] = [
  {
    key: "diesel",
    labelEn: "Diesel / Gas Oil (Fleet & Generators)",
    labelId: "Solar / Diesel (Armada & Genset)",
    unitLabelEn: "Liters / year",
    unitLabelId: "Liter / tahun",
    factorKgPerUnit: 2.68,
    source: "IPCC 2006 / GHG Protocol Baseline",
  },
  {
    key: "petrol",
    labelEn: "Petrol / Gasoline (Company Vehicles)",
    labelId: "Bensin / Petrol (Kenderaan Syarikat)",
    unitLabelEn: "Liters / year",
    unitLabelId: "Liter / tahun",
    factorKgPerUnit: 2.31,
    source: "IPCC 2006 / GHG Protocol Baseline",
  },
  {
    key: "lpg",
    labelEn: "Liquefied Petroleum Gas (LPG)",
    labelId: "Gas LPG Operasi",
    unitLabelEn: "kg / year",
    unitLabelId: "kg / tahun",
    factorKgPerUnit: 2.98,
    source: "IPCC 2006 / GHG Protocol Baseline",
  },
  {
    key: "naturalGas",
    labelEn: "Natural Gas (Piped / Industrial)",
    labelId: "Gas Asli (Paip / Industri)",
    unitLabelEn: "m3 / year",
    unitLabelId: "m3 / tahun",
    factorKgPerUnit: 2.02,
    source: "IPCC 2006 / GHG Protocol Baseline",
  },
];

export const SEDG_V2_DISCLOSURES: SedgDisclosure[] = [
  // Environmental (16: 7 Basic, 5 Intermediate, 4 Advanced)
  {
    code: "SEDG-E01",
    pillar: "E",
    topic: "Energy",
    tier: "Basic",
    titleEn: "Total Energy Consumption (Electricity and Fuel)",
    titleId: "Jumlah Penggunaan Tenaga (Elektrik dan Bahan Api)",
    unit: "kWh / MWh / GJ",
    griMapping: "GRI 302-1",
    evidenceExamples: "Utility bills (TNB/SESB/SEB/PLN), diesel & petrol logs",
  },
  {
    code: "SEDG-E02",
    pillar: "E",
    topic: "Emissions",
    tier: "Basic",
    titleEn: "Scope 1 Direct Greenhouse Gas (GHG) Emissions",
    titleId: "Pelepasan Gas Rumah Kaca (GRK) Langsung Skop 1",
    unit: "tCO2e",
    griMapping: "GRI 305-1",
    evidenceExamples: "Fleet fuel receipts, generator diesel logs, refrigerant logs",
  },
  {
    code: "SEDG-E03",
    pillar: "E",
    topic: "Emissions",
    tier: "Basic",
    titleEn: "Scope 2 Indirect Energy GHG Emissions (Location-Based)",
    titleId: "Pelepasan GRK Tidak Langsung Tenaga Skop 2",
    unit: "tCO2e",
    griMapping: "GRI 305-2",
    evidenceExamples: "12-month electricity bills (kWh) x regional grid factor",
  },
  {
    code: "SEDG-E04",
    pillar: "E",
    topic: "Water",
    tier: "Basic",
    titleEn: "Total Water Withdrawn / Consumed",
    titleId: "Jumlah Pengambilan dan Penggunaan Air",
    unit: "m3 / ML",
    griMapping: "GRI 303-3, GRI 303-5",
    evidenceExamples: "Water utility invoices (Air Selangor, Ranhill SAJ, PDAM)",
  },
  {
    code: "SEDG-E05",
    pillar: "E",
    topic: "Waste",
    tier: "Basic",
    titleEn: "Total Operational Waste Generated",
    titleId: "Jumlah Sisa Buangan Operasi Terhasil",
    unit: "tonnes / kg",
    griMapping: "GRI 306-3",
    evidenceExamples: "Licensed waste contractor weighbridge slips, manifests",
  },
  {
    code: "SEDG-E06",
    pillar: "E",
    topic: "Waste",
    tier: "Basic",
    titleEn: "Total Waste Directed to Disposal",
    titleId: "Jumlah Sisa Dihantar ke Pelupusan",
    unit: "tonnes / kg",
    griMapping: "GRI 306-5",
    evidenceExamples: "Disposal consignment notes, municipal collection invoices",
  },
  {
    code: "SEDG-E07",
    pillar: "E",
    topic: "Waste",
    tier: "Basic",
    titleEn: "Total Waste Diverted from Disposal (Recycled / Reused)",
    titleId: "Jumlah Sisa Dilencongkan daripada Pelupusan (Kitar Semula)",
    unit: "tonnes / kg",
    griMapping: "GRI 306-4",
    evidenceExamples: "Scrap metal, paper, and plastic recycler receipts",
  },
  {
    code: "SEDG-E08",
    pillar: "E",
    topic: "Energy",
    tier: "Intermediate",
    titleEn: "Energy Consumption Breakdown by Fuel and Renewable Sources",
    titleId: "Pecahan Penggunaan Tenaga Mengikut Sumber Bahan Api dan Boleh Baharu",
    unit: "MWh / GJ / %",
    griMapping: "GRI 302-1",
    evidenceExamples: "Solar PV generation logs, NEM bills, fuel type ledger",
  },
  {
    code: "SEDG-E09",
    pillar: "E",
    topic: "Emissions",
    tier: "Intermediate",
    titleEn: "GHG Emissions Reduction Initiatives and Targets",
    titleId: "Inisiatif dan Sasaran Pengurangan Pelepasan GRK",
    unit: "tCO2e saved / %",
    griMapping: "GRI 305-5",
    evidenceExamples: "LED retrofit logs, solar PV plans, fleet efficiency policy",
  },
  {
    code: "SEDG-E10",
    pillar: "E",
    topic: "Water",
    tier: "Intermediate",
    titleEn: "Reduction in Total Water Withdrawn (SEDG v2 Update)",
    titleId: "Pengurangan Jumlah Pengambilan Air (Kemas Kini SEDG v2)",
    unit: "m3 / %",
    griMapping: "GRI 303-3, GRI 303-5",
    evidenceExamples: "Year-on-year water bill comparison, rainwater harvesting logs",
  },
  {
    code: "SEDG-E11",
    pillar: "E",
    topic: "Waste",
    tier: "Intermediate",
    titleEn: "Hazardous (Scheduled) vs Non-Hazardous Waste Breakdown",
    titleId: "Pecahan Sisa Berbahaya (Terjadual) dan Bukan Berbahaya",
    unit: "tonnes / kg",
    griMapping: "GRI 306-3",
    evidenceExamples: "DOE eSWIS / KLHK scheduled waste manifests",
  },
  {
    code: "SEDG-E12",
    pillar: "E",
    topic: "Materials",
    tier: "Intermediate",
    titleEn: "Weight or Volume of Core Materials and Packaging Used",
    titleId: "Berat atau Isipadu Bahan Mentah Utama dan Pembungkusan",
    unit: "tonnes / kg",
    griMapping: "GRI 301-1",
    evidenceExamples: "Procurement inventory records, packaging purchase orders",
  },
  {
    code: "SEDG-E13",
    pillar: "E",
    topic: "Emissions",
    tier: "Advanced",
    titleEn: "Scope 1 and Scope 2 GHG Emissions Intensity (SEDG v2 Update)",
    titleId: "Intensiti Pelepasan GRK Skop 1 dan Skop 2 (Kemas Kini SEDG v2)",
    unit: "tCO2e / revenue or unit",
    griMapping: "GRI 305-4",
    evidenceExamples: "Combined Scope 1+2 divided by audited annual revenue",
  },
  {
    code: "SEDG-E14",
    pillar: "E",
    topic: "Energy",
    tier: "Advanced",
    titleEn: "Energy Intensity Ratio per Revenue or Production Unit",
    titleId: "Nisbah Intensiti Tenaga per Hasil atau Unit Pengeluaran",
    unit: "MWh / revenue or unit",
    griMapping: "GRI 302-3",
    evidenceExamples: "Total energy (MWh) divided by revenue or production output",
  },
  {
    code: "SEDG-E15",
    pillar: "E",
    topic: "Emissions",
    tier: "Advanced",
    titleEn: "Scope 3 Value Chain GHG Emissions (Selected Categories)",
    titleId: "Pelepasan GRK Rantaian Nilai Skop 3 (Kategori Terpilih)",
    unit: "tCO2e",
    griMapping: "GRI 305-3",
    evidenceExamples: "Business travel logs, commuting survey, freight invoices",
  },
  {
    code: "SEDG-E16",
    pillar: "E",
    topic: "Water",
    tier: "Advanced",
    titleEn: "Water Discharge Quality and Water Recycling Rate",
    titleId: "Kualiti Pelepasan Efluen dan Kadar Kitar Semula Air",
    unit: "m3 / %",
    griMapping: "GRI 303-4",
    evidenceExamples: "Effluent lab reports (BOD/COD), greywater reuse metering",
  },

  // Social (13: 5 Basic, 5 Intermediate, 3 Advanced)
  {
    code: "SEDG-S01",
    pillar: "S",
    topic: "Employment",
    tier: "Basic",
    titleEn: "Total Workforce Headcount by Employment Contract",
    titleId: "Jumlah Tenaga Kerja Mengikut Jenis Kontrak",
    unit: "headcount",
    griMapping: "GRI 2-7",
    evidenceExamples: "HR payroll master register (permanent, contract, part-time)",
  },
  {
    code: "SEDG-S02",
    pillar: "S",
    topic: "Human Rights & Labour",
    tier: "Basic",
    titleEn: "Employees Paid At or Above Minimum Wage (SEDG v2 Update)",
    titleId: "Peratusan Pekerja Menerima Gaji Minimum atau Lebih (Kemas Kini SEDG v2)",
    unit: "%",
    griMapping: "GRI 202-1",
    evidenceExamples: "Payroll compliance verification against statutory wage order",
  },
  {
    code: "SEDG-S03",
    pillar: "S",
    topic: "Human Rights & Labour",
    tier: "Basic",
    titleEn: "Prevention and Incidents of Child Labour and Forced Labour",
    titleId: "Pencegahan dan Insiden Buruh Kanak-kanak serta Buruh Paksa",
    unit: "count / policy",
    griMapping: "GRI 408-1, GRI 409-1",
    evidenceExamples: "Age verification SOP, passport custody prohibition, grievance log",
  },
  {
    code: "SEDG-S04",
    pillar: "S",
    topic: "Health & Safety",
    tier: "Basic",
    titleEn: "Work-Related Fatalities and Recordable Injuries (LTIR)",
    titleId: "Kematian dan Kecederaan Berkaitan Kerja (LTIR)",
    unit: "count / rate",
    griMapping: "GRI 403-9",
    evidenceExamples: "DOSH / JKKP / BPJS Ketenagakerjaan accident logs",
  },
  {
    code: "SEDG-S05",
    pillar: "S",
    topic: "Health & Safety",
    tier: "Basic",
    titleEn: "Percentage of Employees Trained on Health and Safety Standards",
    titleId: "Peratusan Pekerja Terlatih dalam Piawaian Keselamatan dan Kesihatan",
    unit: "%",
    griMapping: "GRI 403-5",
    evidenceExamples: "Safety induction attendance sheets, fire drill & PPE records",
  },
  {
    code: "SEDG-S06",
    pillar: "S",
    topic: "Diversity & Inclusion",
    tier: "Intermediate",
    titleEn: "Workforce Diversity Breakdown by Gender and Age Group",
    titleId: "Kepelbagaian Tenaga Kerja Mengikut Jantina dan Kumpulan Umur",
    unit: "%",
    griMapping: "GRI 405-1",
    evidenceExamples: "HR demographic summary (<30, 30-50, >50 years; male/female)",
  },
  {
    code: "SEDG-S07",
    pillar: "S",
    topic: "Employment",
    tier: "Intermediate",
    titleEn: "Annual Employee Turnover Rate",
    titleId: "Kadar Pusing Ganti Pekerja Tahunan",
    unit: "%",
    griMapping: "GRI 401-1",
    evidenceExamples: "Resignation and termination logs divided by average headcount",
  },
  {
    code: "SEDG-S08",
    pillar: "S",
    topic: "Training & Development",
    tier: "Intermediate",
    titleEn: "Average Training Hours per Employee",
    titleId: "Purata Jam Latihan per Pekerja",
    unit: "hours/employee",
    griMapping: "GRI 404-1",
    evidenceExamples: "HRD Corp / internal training attendance logs and hour summaries",
  },
  {
    code: "SEDG-S09",
    pillar: "S",
    topic: "Human Rights & Labour",
    tier: "Intermediate",
    titleEn: "Human Rights and Fair Labour Risk Assessment Coverage",
    titleId: "Liputan Penilaian Risiko Hak Asasi Manusia dan Buruh Adil",
    unit: "% of operations",
    griMapping: "GRI 412-1",
    evidenceExamples: "Internal labour audit checklists, hostel inspection reports",
  },
  {
    code: "SEDG-S10",
    pillar: "S",
    topic: "Community Engagement",
    tier: "Intermediate",
    titleEn: "Community Investments, Donations, and Local Impact Programs",
    titleId: "Pelaburan Komuniti, Sumbangan, dan Program Impak Setempat",
    unit: "MYR / IDR / count",
    griMapping: "GRI 413-1, GRI 203-1",
    evidenceExamples: "CSR receipts, community sponsorship vouchers, event logs",
  },
  {
    code: "SEDG-S11",
    pillar: "S",
    topic: "Diversity & Inclusion",
    tier: "Advanced",
    titleEn: "Gender Remuneration Ratio and Parental Leave Retention",
    titleId: "Nisbah Imbuhan Jantina dan Pengekalan Cuti Ibu Bapa",
    unit: "ratio / %",
    griMapping: "GRI 405-2, GRI 401-3",
    evidenceExamples: "Anonymized grade-band pay ratio, return-to-work logs",
  },
  {
    code: "SEDG-S12",
    pillar: "S",
    topic: "Supply Chain",
    tier: "Advanced",
    titleEn: "Suppliers Screened Against Social and Labour Criteria",
    titleId: "Pembekal yang Disaring Mengikut Kriteria Sosial dan Buruh",
    unit: "%",
    griMapping: "GRI 414-1",
    evidenceExamples: "Signed supplier codes of conduct, vendor onboarding checklists",
  },
  {
    code: "SEDG-S13",
    pillar: "S",
    topic: "Community Engagement",
    tier: "Advanced",
    titleEn: "Local Community Grievance and Impact Mitigation Tracking",
    titleId: "Penjejakan Aduan Komuniti dan Mitigasi Impak Operasi",
    unit: "count / %",
    griMapping: "GRI 413-2",
    evidenceExamples: "Public feedback logbook, noise/dust mitigation logs",
  },

  // Governance (9: 4 Basic, 3 Intermediate, 2 Advanced)
  {
    code: "SEDG-G01",
    pillar: "G",
    topic: "Corporate Governance",
    tier: "Basic",
    titleEn: "Board or Senior Leadership Oversight of Sustainability",
    titleId: "Pengawasan Pengurusan Kanan atau Lembaga Pengarah terhadap Kelestarian",
    unit: "boolean / charter",
    griMapping: "GRI 2-12, GRI 2-13",
    evidenceExamples: "Signed ESG policy statement, management meeting minutes",
  },
  {
    code: "SEDG-G02",
    pillar: "G",
    topic: "Business Ethics",
    tier: "Basic",
    titleEn: "Anti-Bribery and Anti-Corruption Policy Communication",
    titleId: "Komunikasi Polisi Anti-Rasuah dan Anti-Korupsi",
    unit: "% / policy",
    griMapping: "GRI 205-2",
    evidenceExamples: "Signed staff anti-bribery policy (Section 17A MACC / ISO 37001)",
  },
  {
    code: "SEDG-G03",
    pillar: "G",
    topic: "Compliance",
    tier: "Basic",
    titleEn: "Environmental, Labour, and Regulatory Non-Compliance Incidents",
    titleId: "Rekod Ketidakpatuhan dan Denda Peraturan (Alam Sekitar, Buruh, Cukai)",
    unit: "count / MYR",
    griMapping: "GRI 2-27",
    evidenceExamples: "Legal & regulatory compliance register, zero-fine declarations",
  },
  {
    code: "SEDG-G04",
    pillar: "G",
    topic: "Business Ethics",
    tier: "Basic",
    titleEn: "Code of Ethics and Confidential Whistleblowing Mechanism",
    titleId: "Kod Etika dan Saluran Pemberian Maklumat Sulit (Whistleblowing)",
    unit: "boolean / count",
    griMapping: "GRI 2-23, GRI 2-26",
    evidenceExamples: "Employee handbook, dedicated ethics reporting channel SOP",
  },
  {
    code: "SEDG-G05",
    pillar: "G",
    topic: "Corporate Governance",
    tier: "Intermediate",
    titleEn: "Board and Senior Management Diversity Breakdown",
    titleId: "Kepelbagaian Lembaga Pengarah dan Pengurusan Kanan",
    unit: "%",
    griMapping: "GRI 405-1",
    evidenceExamples: "Corporate profile director and C-suite gender/age table",
  },
  {
    code: "SEDG-G06",
    pillar: "G",
    topic: "Risk Management",
    tier: "Intermediate",
    titleEn: "Operations Assessed for Corruption-Related Risks",
    titleId: "Operasi yang Dinilai bagi Risiko Berkaitan Rasuah",
    unit: "% of operations",
    griMapping: "GRI 205-1",
    evidenceExamples: "Procurement & sales risk register, annual corruption risk review",
  },
  {
    code: "SEDG-G07",
    pillar: "G",
    topic: "Risk Management",
    tier: "Intermediate",
    titleEn: "Data Privacy, Cybersecurity, and Business Continuity Controls",
    titleId: "Kawalan Privasi Data, Keselamatan Siber, dan Kesinambungan Perniagaan",
    unit: "boolean / count",
    griMapping: "GRI 418-1",
    evidenceExamples: "PDPA / UU PDP compliance notice, backup & BCP testing logs",
  },
  {
    code: "SEDG-G08",
    pillar: "G",
    topic: "Climate Risk",
    tier: "Advanced",
    titleEn: "Climate-Related Physical and Transition Risk Assessment",
    titleId: "Penilaian Risiko Fizikal dan Peralihan Berkaitan Iklim",
    unit: "matrix / estimate",
    griMapping: "GRI 201-2, IFRS S2",
    evidenceExamples: "Flood/heat disruption risk matrix, energy transition scenario",
  },
  {
    code: "SEDG-G09",
    pillar: "G",
    topic: "Supply Chain & Governance",
    tier: "Advanced",
    titleEn: "ESG-Linked Management KPIs and Third-Party Supplier Audits",
    titleId: "KPI Pengurusan Berpautan ESG dan Audit Pembekal Pihak Ketiga",
    unit: "% / scorecard",
    griMapping: "GRI 2-19, GRI 308-1",
    evidenceExamples: "Executive KPI scorecards, annual supplier ESG audit logs",
  },
];

export const ESG_SERVICE_TIERS: ServiceTierOffer[] = [
  {
    id: "tier-1-readiness",
    badgeEn: "TIER 1 : ENTRY AUDIT",
    badgeId: "TIER 1 : AUDIT KESIAPAN",
    titleEn: "SEDG v2 Readiness & Gap Matrix",
    titleId: "Audit Kesiapan & Matriks Jurang SEDG v2",
    priceRange: "RM 450 - RM 950 / Rp 1,5 jt - 3 jt ($150 - $300)",
    durationEn: "2 - 3 Business Days",
    durationId: "2 - 3 Hari Kerja",
    summaryEn:
      "Fast mapping of existing HR, utility, and operational records against the 38 SEDG v2 / GRI indicators with a prioritized gap action list.",
    summaryId:
      "Pemetaan cepat data HR, bil utiliti, dan rekod operasi sedia ada terhadap 38 indikator SEDG v2 / GRI berserta senarai jurang keutamaan.",
    deliverablesEn: [
      "38-disclosure readiness scorecard (Excel + PDF)",
      "Prioritized missing-evidence checklist for HR and Ops",
      "100% fee rebate if upgraded to Tier 2 within 7 days",
    ],
    deliverablesId: [
      "Kad skor kesiapan 38 indikator (Excel + PDF)",
      "Senarai bukti yang perlu dikumpul oleh pasukan HR dan Operasi",
      "Rebat 100% yuran audit jika naik taraf ke Tier 2 dalam 7 hari",
    ],
  },
  {
    id: "tier-2-report-pack",
    badgeEn: "TIER 2 : CORE DELIVERABLE",
    badgeId: "TIER 2 : PAKET UTAMA",
    titleEn: "SEDG Basic Report + Scope 1-2 Workbook",
    titleId: "Laporan ESG SEDG + Kalkulator Skop 1-2",
    priceRange: "RM 1.100 - RM 2.400 / Rp 3,5 jt - 7,5 jt ($350 - $700)",
    durationEn: "4 - 6 Business Days",
    durationId: "4 - 6 Hari Kerja",
    summaryEn:
      "Complete audit-ready Scope 1 and Scope 2 emissions workbook plus professionally formatted Corporate ESG Report ready for buyers and management.",
    summaryId:
      "Buku kerja pengiraan emisi Skop 1-2 sedia audit bersama naskhah Laporan ESG Korporat berformat kemas untuk pembekal utama dan pengurusan.",
    deliverablesEn: [
      "4-sheet Scope 1-2 & SEDG v2 Master Excel Workbook",
      "Executive ESG Report (Editable DOCX + Print-Ready PDF)",
      "Source provenance and emission-factor audit trail",
    ],
    deliverablesId: [
      "Master Excel 4 helaian (Skop 1-2, Matriks SEDG v2, Jejak Audit)",
      "Laporan ESG Eksekutif (DOCX boleh sunting + PDF sedia cetak)",
      "Dokumentasi sumber dan faktor pelepasan serantau rasmi",
    ],
  },
  {
    id: "tier-3-dashboard-retainer",
    badgeEn: "TIER 3 : EXECUTIVE BI & RETAINER",
    badgeId: "TIER 3 : DASBOR BI & RETAINER",
    titleEn: "Interactive ESG KPI Dashboard & Data SOP",
    titleId: "Dasbor KPI ESG Interaktif & SOP Pengumpulan Data",
    priceRange: "RM 1.600 - RM 3.800+ / Rp 5 jt - 12 jt+ ($500 - $1.200+)",
    durationEn: "1 - 2 Weeks",
    durationId: "1 - 2 Minggu",
    summaryEn:
      "Monthly data-collection SOP across HR/Finance/Ops paired with a lightweight executive KPI dashboard for recurring supply-chain renewals.",
    summaryId:
      "SOP pengumpulan data bulanan merentas HR/Kewangan/Operasi bersama dasbor KPI eksekutif untuk pembaharuan rantaian bekalan berkala.",
    deliverablesEn: [
      "Interactive Looker Studio or static client-side ESG dashboard",
      "Inter-department monthly log templates (HR, Fleet, Utilities)",
      "Optional quarterly/annual metric refresh retainer",
    ],
    deliverablesId: [
      "Dasbor interaktif Looker Studio atau portal statis khusus syarikat",
      "Templat log bulanan antara jabatan (HR, Armada, Utiliti)",
      "Opsi kemas kini data suku tahunan atau tahunan",
    ],
  },
];

