/**
 * Transmittal register.
 *
 * The site never stores or hosts the transmittal documents themselves. Each row
 * keeps the transmittal number, a short title, its category, the issue date and
 * the Google Drive folder link; clicking a row opens that folder in a new tab.
 *
 * To add or change a transmittal, edit TRANSMITTALS below. `driveUrl` must be
 * the full folder link copied from Drive (https://drive.google.com/drive/folders/...).
 */

export type TransmittalCategory = "alarm" | "fighting" | "general";

export type Transmittal = {
  /** Register number, e.g. "TR-001". */
  tr: string;
  /** Short English title shown in the list. */
  title: string;
  /** Arabic title, when the register has one. */
  titleAr?: string;
  category: TransmittalCategory;
  /** Full Google Drive folder link. Opens in a new tab. */
  driveUrl: string;
  /** Issue date as yyyy-mm-dd. */
  issueDate?: string;
  /** Status exactly as written in the register (Approved, Under review, ...). */
  status?: string;
};

export const TRANSMITTAL_CATEGORIES: {
  key: TransmittalCategory;
  label: string;
}[] = [
  { key: "alarm", label: "Alarm" },
  { key: "fighting", label: "Fighting" },
  { key: "general", label: "General" },
];

export const TRANSMITTAL_CATEGORY_STYLES: Record<
  TransmittalCategory,
  { chip: string; dot: string }
> = {
  alarm: {
    chip: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  fighting: {
    chip: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
  general: {
    chip: "border-slate-200 bg-slate-100 text-slate-600",
    dot: "bg-slate-400",
  },
};

export const TRANSMITTALS: Transmittal[] = [
  {
    tr: "TR-001",
    title: "Fire Alarm - HSE Area",
    titleAr: "إنذار حريق - منطقة HSE",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1ATECCvv3SzjIrSr_rRpTY4TBX5eZd7ou",
    issueDate: "2026-03-26",
    status: "APPROVED; APPROVED WITH COMMENT",
  },
  {
    tr: "TR-002",
    title: "Transformer Scenarios Comparison",
    titleAr: "مقارنة سيناريوهات المحولات",
    category: "general",
    driveUrl: "https://drive.google.com/drive/folders/12yI9hiAporw_SQipvpBGbWY_kVvszps5",
    issueDate: "2026-05-19",
    status: "APPROVED",
  },
  {
    tr: "TR-003",
    title: "Gas Cylinder Locations - Units",
    titleAr: "مواقع أسطوانات الغاز - الوحدات",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1Sk3wy8eE1zbsWZdT9-ixL31tJRvl04IW",
    issueDate: "2026-05-20",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-004",
    title: "Water Deluge Skid and Tie-in",
    titleAr: "شبكة الديلوج ووصلات الربط",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1yxSqaX6eeycLyV4Rk4nAORWX1DKdKfeR",
    issueDate: "2026-06-10",
    status: "To be edited",
  },
  {
    tr: "TR-005",
    title: "Fire Alarm - Training and Movement",
    titleAr: "إنذار حريق - مبنى التدريب والحركة",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1H7bRR3HmkdjTjwHkxcCRjxlhk0vJnK5U",
    issueDate: "2026-06-09",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-006",
    title: "Fire Alarm - Main Electrical Station",
    titleAr: "إنذار حريق - المحطة الكهربية الرئيسية",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1JhPA2Qye4Jt9n4LaL7Ozz4FuNvOlcP6f",
    issueDate: "2026-06-20",
    status: "APPROVED WITH COMMENT; APPROVED",
  },
  {
    tr: "TR-007",
    title: "Cable Routing - Utilities 01",
    titleAr: "مسارات كابلات - مرافق 01",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1Pe0pKKtGwlOQ7bJshfoLsNncrz6QINwi",
    issueDate: "2026-06-09",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-008",
    title: "Gas Cylinder Locations - Plant Wide",
    titleAr: "مواقع أسطوانات الغاز - عموم الموقع",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/12hdK_YXRJoMj-fXtU-K8n7kKELSlTyMO",
    issueDate: "2026-07-05",
    status: "PENDING APPROVAL",
  },
  {
    tr: "TR-009",
    title: "Cable Routing - Firefighting Station",
    titleAr: "مسارات كابلات - محطة الإطفاء الجديدة",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1zwTxvH8p9PfuuRop0K-YfzFqeITOsU3R",
    issueDate: "2026-07-16",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-010",
    title: "Cable Routing - Station 14A",
    titleAr: "مسارات كابلات - محطة 14A",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1SCuHL3QT2jWqhwyOphRMr7xTWH6JZHwL",
    issueDate: "2026-07-19",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-011",
    title: "Cable Routing - Station 14",
    titleAr: "مسارات كابلات - محطة 14",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1WtlanJ1OTf1VG3ci8XVCZOIhkVJZMbbe",
    issueDate: "2026-07-21",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-012",
    title: "Cable Routing - Clinic Buildings",
    titleAr: "مسارات كابلات - مباني العيادات",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1uUQjuXaZH2m_m0Q0zW0eML5cIAMxI_uv",
    issueDate: "2026-07-21",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-013",
    title: "Cable Routing - Legal and Customs",
    titleAr: "مسارات كابلات - القانونية والجمارك",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1ykFJli52_Iwv0RZIxC-S2Uq_9E8rMEa_",
    issueDate: "2026-07-26",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-014",
    title: "Cable Routing - Aromatics Station 3",
    titleAr: "مسارات كابلات - محطة العطريات 3",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1uF82WUrQRYLuOvYCbkTjV6xfmC23zrYf",
    issueDate: "2026-07-30",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-015",
    title: "Cable Routing - Aromatics DCS",
    titleAr: "مسارات كابلات - غرفة تحكم العطريات",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/150IiOourkLkIVbdeMhSDycL4OsqKWUGz",
    issueDate: "2026-08-04",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-016",
    title: "Cable Routing - Aromatics Stations 01-02",
    titleAr: "مسارات كابلات - محطات العطريات 01 و02",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1rxyBaOYH82g6hnCruUMqxtKvMaAlnbnw",
    issueDate: "2026-08-04",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-017",
    title: "Water Spray - Receiving Storage Station 11",
    titleAr: "رش مياه - محطة استلام التخزين 11",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1KAba3cdSEsmzs_Ergl6iQlHIlCXJn6sW",
    issueDate: "2026-08-11",
    status: "APPROVED WITH COMMENT; APPROVED",
  },
  {
    tr: "TR-018",
    title: "Cable Routing - Lab Buildings",
    titleAr: "مسارات كابلات - مباني المعمل",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/146q87gwnUMfAHu9gcOCNAa6Wq5ttE8oL",
    issueDate: "2026-08-18",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-019",
    title: "Cable Routing - Units 100/200",
    titleAr: "مسارات كابلات - وحدات 100/200",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1KidcptKlt8MmC9WH4aumJ9ut_LrWr6Fb",
    issueDate: "2026-08-23",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-020",
    title: "Fire Alarm Devices Part Number",
    titleAr: "أرقام أجزاء أجهزة الإنذار",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1wYVZ1qagM3dgBa1B2Grd1bGdBkVRq3al",
    issueDate: "2026-09-03",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-021",
    title: "Cable Routing - Final Oils DCS",
    titleAr: "مسارات كابلات - زيوت نهائية DCS",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1KyGIMTtn19YjYWetQRh3p85AKBSvcdFu",
    issueDate: "2026-09-06",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-022",
    title: "Cable Routing - Nitrogen Area",
    titleAr: "مسارات كابلات - منطقة النيتروجين",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1gRnryYEQPMstRfpYevsiwVfA7m7p-AG-",
    issueDate: "2026-09-13",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-023",
    title: "Cable Routing - Biological Treatment",
    titleAr: "مسارات كابلات - المعالجة البيولوجية",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1wnW8FECAEeqwvPWbjZJphOlun6Qmk7HN",
    issueDate: "2026-09-23",
    status: "HOLD",
  },
  {
    tr: "TR-024",
    title: "Water Spray - Movement Area",
    titleAr: "رش مياه - محولات منطقة الحركة",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/11hCIc1plAwogxf0AefyQbL_qNEKtg90z",
    issueDate: "2026-09-24",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-025",
    title: "CO2 Lab Area",
    titleAr: "إطفاء CO2 - منطقة المعمل",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1CqZ0y98prbqYZQEC-Y2RV6Fk9_dWNEjn",
    issueDate: "2026-09-26",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-026",
    title: "CO2 Utilities Area",
    titleAr: "إطفاء CO2 - منطقة المرافق",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1W4cuJi2E-pvbnjjhosArJGJqTCvur_SK",
    issueDate: "2026-09-26",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-027",
    title: "CO2 Nitrogen Area",
    titleAr: "إطفاء CO2 - منطقة النيتروجين",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1CMhSRS-Db_H1npG0j4t3BULwIh_SR5sq",
    issueDate: "2026-09-29",
    status: "APPROVED",
  },
  {
    tr: "TR-028",
    title: "Cable Routing - Chemical Lab Area",
    titleAr: "مسارات كابلات - المعمل الكيميائي",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1rwNJee9h1xe4k5xueNnLsiONxX01ucBR",
    issueDate: "2026-09-29",
    status: "APPROVED WITH COMMENT",
  },
  {
    tr: "TR-029",
    title: "Standpipe - Admin Area",
    titleAr: "ستاندبايب - المنطقة الإدارية",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1nZmwnDyRBOVwzeB6QwAk1Q33svREgrgD",
    issueDate: "2026-10-05",
    status: "APPROVED",
  },
  {
    tr: "TR-030",
    title: "Standpipe - Chemical Laboratory Area",
    titleAr: "ستاندبايب - المعمل الكيميائي",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1FGxLCE7X49-mXIpJCL3D5OdNMx69k20a",
    issueDate: "2026-10-05",
    status: "hold",
  },
  {
    tr: "TR-031",
    title: "Standpipe - Training Area",
    titleAr: "ستاندبايب - منطقة التدريب",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1kvdvHFQLkWjFl0_BsoEqmfkZetlKmkM1",
    issueDate: "2026-10-05",
    status: "hold",
  },
  {
    tr: "TR-032",
    title: "Standpipe - Clinic Area",
    titleAr: "ستاندبايب - منطقة العيادة",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1FNrsNPKym15o-8t0ala8a_uohqNgfrGw",
    issueDate: "2026-10-06",
    status: "hold",
  },
  {
    tr: "TR-033",
    title: "Standpipe - Final Oil Units Area",
    titleAr: "ستاندبايب - منطقة الزيوت النهائية",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/101ta59gfRnioELPOcwD2eBPawAij8i4j",
    issueDate: "2026-10-05",
    status: "hold",
  },
  {
    tr: "TR-034",
    title: "Standpipe - Receiving Storage Area",
    titleAr: "ستاندبايب - منطقة استلام التخزين",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/14jlfQ3Upw0jwW5WvyVFDOpY0AFlefKlP",
    issueDate: "2026-10-06",
    status: "PENDING APPROVAL",
  },
  {
    tr: "TR-035",
    title: "Cable Routing - Main Administration",
    titleAr: "مسارات كابلات - مبنى الإدارة الرئيسي",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1lnVECBxZNB-j4hEHPFdvFB5QYLSGgvqE",
    issueDate: "2026-10-21",
    status: "APPROVED",
  },
  {
    tr: "TR-036",
    title: "Water Spray - Main Electrical Station",
    titleAr: "رش مياه - المحطة الكهربية الرئيسية",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1sFifXYERqRpizA9eHEmfCMP4s6EOE6S0",
    issueDate: "2026-10-21",
    status: "APPROVED",
  },
  {
    tr: "TR-037",
    title: "CO2 300-600-700 Area",
    titleAr: "إطفاء CO2 - منطقة 300-600-700",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1u31c4kV2al15cIte4R8uKUb0mY3fVdQE",
    issueDate: "2026-10-27",
    status: "PENDING APPROVAL",
  },
  {
    tr: "TR-038",
    title: "CO2 Aromatics Area",
    titleAr: "إطفاء CO2 - منطقة العطريات",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1ulMMObYhYj0NG0kRsD1vZdgmcQsLufbZ",
    issueDate: "2026-10-28",
    status: "PENDING APPROVAL",
  },
  {
    tr: "TR-039",
    title: "CO2 Biological Treatment Area",
    titleAr: "إطفاء CO2 - المعالجة البيولوجية",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1skdYz_RvHI13nzrhYNXgRZjvBf2c9OrG",
    issueDate: "2026-10-29",
    status: "PENDING APPROVAL",
  },
  {
    tr: "TR-040",
    title: "Cable Routing - Essential Oils Area",
    titleAr: "مسارات كابلات - الزيوت الأساسية",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1A64UOfvxT-jwwXuwvdaC67QHMawOoVE4",
    issueDate: "2026-10-21",
    status: "PENDING APPROVAL",
  },
  {
    tr: "TR-041",
    title: "Cable Routing - Distillation Area",
    titleAr: "مسارات كابلات - منطقة التقطير",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1dyuppxMP5b7_fe0ntmbku-FNUy6srewN",
    issueDate: "2026-11-10",
    status: "",
  },
  {
    tr: "TR-042",
    title: "As-Built - Legal Area",
    titleAr: "رسومات تنفيذية - المنطقة القانونية",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/10_aEe1uUPGEGtBHujEIfRW32zOT50Dxs",
    issueDate: "2026-11-16",
    status: "",
  },
  {
    tr: "TR-043",
    title: "As-Built - Training Area",
    titleAr: "رسومات تنفيذية - منطقة التدريب",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/1GHyZVgpx6NFbsGb0iaELNFZ6eKEbTHp2",
    issueDate: "2026-11-16",
    status: "",
  },
  {
    tr: "TR-044",
    title: "As-Built - HSE Area",
    titleAr: "رسومات تنفيذية - منطقة HSE",
    category: "alarm",
    driveUrl: "https://drive.google.com/drive/folders/15CRlUnvj6thpQ5uXkAHx-Nh72LOOkrvY",
    issueDate: "2026-11-16",
    status: "",
  },
  {
    tr: "TR-045",
    title: "CO2 Chemical Lab Area",
    titleAr: "إطفاء CO2 - المعمل الكيميائي",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1PwyTqyCBrQJRDDj6e_oiGCBH8oGlpT5q",
    issueDate: "2026-11-19",
    status: "",
  },
  {
    tr: "TR-046",
    title: "Water Spray Lab Area",
    titleAr: "رش مياه - معمل المنطقة",
    category: "fighting",
    driveUrl: "https://drive.google.com/drive/folders/1fRcIr1dHgkTvIimxWVaqsizV-gv7iO-a",
    issueDate: "2026-11-26",
    status: "",
  },
];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatTransmittalDate(iso?: string) {
  if (!iso) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return iso;
  const month = MONTHS[Number(match[2]) - 1] ?? "";
  return `${Number(match[3])} ${month} ${match[1]}`;
}

export function transmittalStatusTone(status?: string) {
  const value = (status ?? "").trim().toLowerCase();
  if (!value) return "";
  if (
    value.includes("hold") ||
    value.includes("to be edited") ||
    value.includes("reject") ||
    value.includes("cancel")
  )
    return "text-rose-700";
  if (value.includes("pending")) return "text-amber-700";
  if (value.includes("approve")) return "text-emerald-700";
  return "text-slate-600";
}
