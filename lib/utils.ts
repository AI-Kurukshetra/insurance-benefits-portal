import {
  CoverageType,
  DependentRelationship,
  Enrollment,
  EnrollmentStatus,
  Plan,
  PlanType,
  ClaimStatus,
} from "./types";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(date: string | Date): string {
  const value = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(value);
}

export function formatDateShort(date: string | Date): string {
  const value = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(value);
}

export function formatDateTime(date: string | Date): string {
  const value = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}

export function timeAgo(date: string | Date): string {
  const value = typeof date === "string" ? new Date(date) : date;
  const diff = Date.now() - value.getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function calculateAge(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

export function isExpiringSoon(date: string, withinDays = 30): boolean {
  return daysUntil(date) <= withinDays;
}

export function truncate(text: string, max = 120): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 3)}...`;
}

export function generateClaimNumber(): string {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `CLM-${y}${m}${d}-${rand}`;
}

export function generateInvoiceNumber(): string {
  const date = new Date();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const rand = String(Math.floor(Math.random() * 99999)).padStart(5, "0");
  return `INV-${y}${m}-${rand}`;
}

export function generateSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const PLAN_TYPE_CONFIG: Record<PlanType, { label: string; color: string; bgColor: string; lightBg: string; icon: string; gradient: string; borderColor: string; cssVar: string }> = {
  dental: {
    label: "Dental",
    color: "#3b82f6",
    bgColor: "#eff6ff",
    lightBg: "#eff6ff",
    icon: "Tooth",
    gradient: "from-blue-500 to-sky-500",
    borderColor: "#bfdbfe",
    cssVar: "--dental",
  },
  vision: {
    label: "Vision",
    color: "#8b5cf6",
    bgColor: "#f5f3ff",
    lightBg: "#f5f3ff",
    icon: "Eye",
    gradient: "from-purple-500 to-indigo-500",
    borderColor: "#ddd6fe",
    cssVar: "--vision",
  },
  life: {
    label: "Life",
    color: "#10b981",
    bgColor: "#ecfdf5",
    lightBg: "#ecfdf5",
    icon: "Heart",
    gradient: "from-emerald-500 to-teal-500",
    borderColor: "#bbf7d0",
    cssVar: "--life",
  },
  disability: {
    label: "Disability",
    color: "#f59e0b",
    bgColor: "#fffbeb",
    lightBg: "#fffbeb",
    icon: "Activity",
    gradient: "from-amber-500 to-orange-500",
    borderColor: "#fde68a",
    cssVar: "--disability",
  },
  accident: {
    label: "Accident",
    color: "#ef4444",
    bgColor: "#fef2f2",
    lightBg: "#fef2f2",
    icon: "Shield",
    gradient: "from-red-500 to-rose-500",
    borderColor: "#fecaca",
    cssVar: "--accident",
  },
  hospital_indemnity: {
    label: "Hospital Indemnity",
    color: "#06b6d4",
    bgColor: "#ecfeff",
    lightBg: "#ecfeff",
    icon: "Hospital",
    gradient: "from-cyan-500 to-sky-500",
    borderColor: "#a5f3fc",
    cssVar: "--hospital",
  },
  critical_illness: {
    label: "Critical Illness",
    color: "#ec4899",
    bgColor: "#fdf2f8",
    lightBg: "#fdf2f8",
    icon: "AlertTriangle",
    gradient: "from-pink-500 to-rose-500",
    borderColor: "#fbcfe8",
    cssVar: "--critical",
  },
  supplemental: {
    label: "Supplemental",
    color: "#6366f1",
    bgColor: "#eef2ff",
    lightBg: "#eef2ff",
    icon: "Sparkles",
    gradient: "from-indigo-500 to-violet-500",
    borderColor: "#c7d2fe",
    cssVar: "--supplemental",
  },
};

const CLAIM_STATUS_CONFIG: Record<ClaimStatus, { label: string; color: string; bgColor: string; icon: string; step: number; description: string }> = {
  submitted: {
    label: "Submitted",
    color: "#2563eb",
    bgColor: "#eff6ff",
    icon: "Send",
    step: 1,
    description: "We received your submission and are logging it now.",
  },
  received: {
    label: "Received",
    color: "#0ea5e9",
    bgColor: "#e0f2fe",
    icon: "Inbox",
    step: 2,
    description: "Your claim is queued for review.",
  },
  in_review: {
    label: "In Review",
    color: "#f59e0b",
    bgColor: "#fffbeb",
    icon: "Scan",
    step: 3,
    description: "A specialist is reviewing your documents.",
  },
  approved: {
    label: "Approved",
    color: "#16a34a",
    bgColor: "#f0fdf4",
    icon: "BadgeCheck",
    step: 4,
    description: "Your claim is approved and will be paid soon.",
  },
  rejected: {
    label: "Rejected",
    color: "#dc2626",
    bgColor: "#fef2f2",
    icon: "Ban",
    step: 4,
    description: "We need more info to complete your claim.",
  },
  paid: {
    label: "Paid",
    color: "#0f766e",
    bgColor: "#ccfbf1",
    icon: "DollarSign",
    step: 5,
    description: "Your payment has been issued.",
  },
  appealed: {
    label: "Appealed",
    color: "#9333ea",
    bgColor: "#f3e8ff",
    icon: "Scale",
    step: 5,
    description: "Appeal received. Our team is reviewing it.",
  },
};

const ENROLLMENT_STATUS_CONFIG: Record<EnrollmentStatus, { label: string; color: string; bgColor: string }> = {
  active: { label: "Active", color: "#16a34a", bgColor: "#f0fdf4" },
  pending: { label: "Pending", color: "#f59e0b", bgColor: "#fffbeb" },
  cancelled: { label: "Cancelled", color: "#dc2626", bgColor: "#fef2f2" },
  expired: { label: "Expired", color: "#64748b", bgColor: "#f1f5f9" },
  suspended: { label: "Suspended", color: "#0f172a", bgColor: "#e2e8f0" },
};

export function getPlanTypeConfig(type: PlanType) {
  return PLAN_TYPE_CONFIG[type];
}

export function getClaimStatusConfig(status: ClaimStatus) {
  return CLAIM_STATUS_CONFIG[status];
}

export function getEnrollmentStatusConfig(status: EnrollmentStatus) {
  return ENROLLMENT_STATUS_CONFIG[status];
}

export function getCoverageTypeLabel(type: CoverageType): string {
  const map: Record<CoverageType, string> = {
    individual: "Individual",
    employee_spouse: "Employee + Spouse",
    employee_children: "Employee + Children",
    family: "Family",
  };
  return map[type];
}

export function getRelationshipLabel(relationship: DependentRelationship): string {
  const map: Record<DependentRelationship, string> = {
    spouse: "Spouse",
    child: "Child",
    domestic_partner: "Domestic Partner",
    parent: "Parent",
    other: "Other",
  };
  return map[relationship];
}

export function deductibleRemaining(enrollment: Enrollment, plan: Plan): number {
  const deductible = plan.deductible ?? 0;
  return Math.max(deductible - enrollment.deductible_used, 0);
}

export function oopRemaining(enrollment: Enrollment, plan: Plan): number {
  const oop = plan.out_of_pocket_max ?? 0;
  return Math.max(oop - enrollment.oop_used, 0);
}

export function validateFileType(file: File, allowed: string[]): { valid: boolean; error?: string } {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!allowed.includes(ext)) {
    return { valid: false, error: `File type .${ext || "unknown"} is not allowed` };
  }
  return { valid: true };
}

const MAGIC_BYTES: Record<string, number[]> = {
  pdf: [0x25, 0x50, 0x44, 0x46],
  jpg: [0xff, 0xd8, 0xff],
  jpeg: [0xff, 0xd8, 0xff],
  png: [0x89, 0x50, 0x4e, 0x47],
  webp: [0x52, 0x49, 0x46, 0x46],
};

export async function validateFileMagicBytes(file: File): Promise<{ valid: boolean; detectedType: string }> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer).slice(0, 4);
  const detected = Object.entries(MAGIC_BYTES).find(([, sig]) => sig.every((b, i) => bytes[i] === b));
  return { valid: Boolean(detected), detectedType: detected?.[0] ?? "unknown" };
}

export function getStoragePath(bucket: string, userId: string, filename: string): string {
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "-");
  return `${bucket}/${userId}/${Date.now()}-${safe}`;
}

export function daysUntil(date: string): number {
  const target = new Date(date);
  const diff = target.getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getBenefitYear(): { start: string; end: string; daysRemaining: number } {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const end = new Date(now.getFullYear(), 11, 31);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
    daysRemaining: daysUntil(end.toISOString()),
  };
}

export function getPlanRecommendations(dependentCount: number, budget: number): PlanType[] {
  const types: PlanType[] = ["dental", "vision", "life", "supplemental"];
  if (budget > 75) {
    types.push("critical_illness", "hospital_indemnity");
  }
  if (dependentCount > 0) {
    types.push("accident");
  }
  return Array.from(new Set(types));
}

export function sanitizeText(str: string): string {
  return str.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

