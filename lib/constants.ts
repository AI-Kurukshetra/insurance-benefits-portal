import {
  BenefitTier,
  CoverageType,
  NotificationPreferences,
  PlanType,
} from "./types";
import type { NotificationType } from "./types";

export const PLAN_TYPES = [
  {
    type: "dental" as PlanType,
    label: "Dental",
    color: "#3b82f6",
    bgColor: "#eff6ff",
    lightBg: "#eff6ff",
    icon: "Tooth",
    gradient: "from-blue-500 to-sky-500",
    borderColor: "#bfdbfe",
    cssVar: "--dental",
  },
  {
    type: "vision" as PlanType,
    label: "Vision",
    color: "#8b5cf6",
    bgColor: "#f5f3ff",
    lightBg: "#f5f3ff",
    icon: "Eye",
    gradient: "from-purple-500 to-indigo-500",
    borderColor: "#ddd6fe",
    cssVar: "--vision",
  },
  {
    type: "life" as PlanType,
    label: "Life",
    color: "#10b981",
    bgColor: "#ecfdf5",
    lightBg: "#ecfdf5",
    icon: "Heart",
    gradient: "from-emerald-500 to-teal-500",
    borderColor: "#bbf7d0",
    cssVar: "--life",
  },
  {
    type: "disability" as PlanType,
    label: "Disability",
    color: "#f59e0b",
    bgColor: "#fffbeb",
    lightBg: "#fffbeb",
    icon: "Activity",
    gradient: "from-amber-500 to-orange-500",
    borderColor: "#fde68a",
    cssVar: "--disability",
  },
  {
    type: "accident" as PlanType,
    label: "Accident",
    color: "#ef4444",
    bgColor: "#fef2f2",
    lightBg: "#fef2f2",
    icon: "Shield",
    gradient: "from-red-500 to-rose-500",
    borderColor: "#fecaca",
    cssVar: "--accident",
  },
  {
    type: "hospital_indemnity" as PlanType,
    label: "Hospital Indemnity",
    color: "#06b6d4",
    bgColor: "#ecfeff",
    lightBg: "#ecfeff",
    icon: "Hospital",
    gradient: "from-cyan-500 to-sky-500",
    borderColor: "#a5f3fc",
    cssVar: "--hospital",
  },
  {
    type: "critical_illness" as PlanType,
    label: "Critical Illness",
    color: "#ec4899",
    bgColor: "#fdf2f8",
    lightBg: "#fdf2f8",
    icon: "AlertTriangle",
    gradient: "from-pink-500 to-rose-500",
    borderColor: "#fbcfe8",
    cssVar: "--critical",
  },
  {
    type: "supplemental" as PlanType,
    label: "Supplemental",
    color: "#6366f1",
    bgColor: "#eef2ff",
    lightBg: "#eef2ff",
    icon: "Sparkles",
    gradient: "from-indigo-500 to-violet-500",
    borderColor: "#c7d2fe",
    cssVar: "--supplemental",
  },
];

export const CLAIM_STATUSES = [
  {
    status: "submitted" as const,
    label: "Submitted",
    color: "#2563eb",
    bgColor: "#eff6ff",
    icon: "Send",
    step: 1,
    description: "Your claim is on its way to our team.",
  },
  {
    status: "received" as const,
    label: "Received",
    color: "#0ea5e9",
    bgColor: "#e0f2fe",
    icon: "Inbox",
    step: 2,
    description: "We received your claim and are queuing it for review.",
  },
  {
    status: "in_review" as const,
    label: "In Review",
    color: "#f59e0b",
    bgColor: "#fffbeb",
    icon: "Scan",
    step: 3,
    description: "A specialist is reviewing the details now.",
  },
  {
    status: "approved" as const,
    label: "Approved",
    color: "#16a34a",
    bgColor: "#f0fdf4",
    icon: "BadgeCheck",
    step: 4,
    description: "Your claim has been approved.",
  },
  {
    status: "rejected" as const,
    label: "Rejected",
    color: "#dc2626",
    bgColor: "#fef2f2",
    icon: "Ban",
    step: 4,
    description: "We need additional details to complete this claim.",
  },
  {
    status: "paid" as const,
    label: "Paid",
    color: "#0f766e",
    bgColor: "#ccfbf1",
    icon: "DollarSign",
    step: 5,
    description: "Payment has been processed.",
  },
  {
    status: "appealed" as const,
    label: "Appealed",
    color: "#9333ea",
    bgColor: "#f3e8ff",
    icon: "Scale",
    step: 5,
    description: "An appeal is currently under review.",
  },
];

export const CLAIM_TYPES_BY_PLAN_TYPE: Record<PlanType, string[]> = {
  dental: ["Cleaning", "Filling", "Extraction", "Orthodontics"],
  vision: ["Eye Exam", "Frames", "Contacts", "LASIK"],
  life: ["Policy Update", "Beneficiary Change", "Payout"],
  disability: ["Short-term", "Long-term", "Workplace Injury"],
  accident: ["ER Visit", "Hospital Stay", "Rehab"],
  hospital_indemnity: ["Overnight Stay", "Surgery", "Childbirth"],
  critical_illness: ["Cancer", "Stroke", "Heart Attack"],
  supplemental: ["Wellness", "Preventive", "Other"],
};

export const PROCEDURE_CODE_HINTS: Record<string, string> = {
  D1110: "Adult Cleaning",
  D0274: "4 Bitewing X-rays",
  D0140: "Limited Oral Exam",
  V2020: "Standard Frames",
  V2799: "Lens Upgrade",
};

export const COVERAGE_TYPE_OPTIONS: { label: string; value: CoverageType }[] = [
  { label: "Individual", value: "individual" },
  { label: "Employee + Spouse", value: "employee_spouse" },
  { label: "Employee + Children", value: "employee_children" },
  { label: "Family", value: "family" },
];

export const DEMO_ACCOUNTS = {
  member: { email: "bacancyuser@bacancy.com", password: "B@cancy2024", name: "Alex Johnson" },
  admin: { email: "admin@beamcare.com", password: "Admin@2024", name: "Sarah Chen" },
  employer: { email: "hr@bacancy.com", password: "HR@2024", name: "Marcus Thompson" },
};

export const STORAGE_BUCKETS = {
  policyDocs: "policy-docs",
  claimDocs: "claim-docs",
  avatars: "avatars",
};

export const SUPPORT_PHONE = "1-800-232-6227";
export const APP_URL = "http://localhost:3000";

export const MAX_DEPENDENTS = 6;
export const MAX_BENEFICIARIES = 5;
export const MAX_RECEIPTS_PER_CLAIM = 5;
export const MAX_FILE_SIZE_MB = 10;

export const ALLOWED_FILE_TYPES = {
  receipts: ["pdf", "jpg", "jpeg", "png", "webp"],
  docs: ["pdf"],
};

export const NOTIFICATION_PREFS_DEFAULT: NotificationPreferences = {
  email_claims: true,
  email_enrollment: true,
  inapp_all: true,
};

export const WELLNESS_TIERS = [
  { min: 0, name: "Bronze" },
  { min: 500, name: "Silver" },
  { min: 1500, name: "Gold" },
  { min: 3000, name: "Platinum" },
];

export const ONBOARDING_STEPS = [
  { id: "profile", label: "Complete your profile", link: "/profile" },
  { id: "plan", label: "Choose a plan", link: "/get-covered" },
  { id: "dependents", label: "Add dependents", link: "/dependents" },
  { id: "id-card", label: "View your ID card", link: "/id-card" },
];

export const FAQ_ITEMS = [
  {
    category: "Enrollment",
    items: [
      {
        question: "When can I enroll?",
        answer: "You can enroll during open enrollment or after a qualifying life event.",
      },
      {
        question: "Can I change my plan mid-year?",
        answer: "Changes are allowed during open enrollment or with a qualifying event.",
      },
      {
        question: "What documents do I need?",
        answer: "Have your dependent details and any prior coverage information ready.",
      },
    ],
  },
  {
    category: "Claims",
    items: [
      {
        question: "How do I submit a claim?",
        answer: "Use the 4-step claim wizard and upload a receipt or EOB.",
      },
      {
        question: "How long does processing take?",
        answer: "Most claims are reviewed within 2-5 business days.",
      },
      {
        question: "What if my claim is rejected?",
        answer: "You can appeal directly from the claim detail page.",
      },
    ],
  },
  {
    category: "Coverage",
    items: [
      {
        question: "How do I know what is covered?",
        answer: "Check your plan details and the coverage highlights section.",
      },
      {
        question: "Where is my digital ID card?",
        answer: "Your ID card is always available from the member sidebar.",
      },
      {
        question: "Do plans auto-renew?",
        answer: "Yes, auto-renew is on by default unless you disable it.",
      },
    ],
  },
  {
    category: "Billing",
    items: [
      {
        question: "How are premiums paid?",
        answer: "Premiums are typically deducted from payroll each month.",
      },
      {
        question: "Where can I see invoices?",
        answer: "View invoices in the Billing section of your dashboard.",
      },
      {
        question: "What if a payment is overdue?",
        answer: "We will notify you and your employer if a payment is overdue.",
      },
    ],
  },
  {
    category: "Support",
    items: [
      {
        question: "How do I contact support?",
        answer: "Call us at 1-800-232-6227 or start a chat from the help widget.",
      },
      {
        question: "Is my data secure?",
        answer: "Yes. BeamCare uses HIPAA-aligned security practices.",
      },
      {
        question: "How do I reset my password?",
        answer: "Use the Forgot Password link on the login page.",
      },
    ],
  },
  {
    category: "Wellness",
    items: [
      {
        question: "How do I earn wellness points?",
        answer: "Complete checkups, submit claims, and engage with wellness perks.",
      },
      {
        question: "Can I redeem points for rewards?",
        answer: "Yes, redeem points for available perks in the Wellness section.",
      },
      {
        question: "What are wellness tiers?",
        answer: "Tiers are based on yearly points and unlock additional perks.",
      },
    ],
  },
];

export const NOTIFICATION_LABELS: Record<NotificationType, string> = {
  claim_submitted: "Claim submitted",
  claim_received: "Claim received",
  claim_in_review: "Claim in review",
  claim_approved: "Claim approved",
  claim_rejected: "Claim rejected",
  claim_paid: "Claim paid",
  enrollment_confirmed: "Enrollment confirmed",
  enrollment_expiring: "Enrollment expiring",
  enrollment_cancelled: "Enrollment cancelled",
  plan_added: "New plan available",
  payment_due: "Payment due",
  deductible_met: "Deductible met",
  oop_max_met: "Out of pocket max met",
  dependent_added: "Dependent added",
  welcome: "Welcome to BeamCare",
  plan_expiry_30: "Plan expiring in 30 days",
  plan_expiry_7: "Plan expiring in 7 days",
  feedback_request: "Share your feedback",
  system: "System message",
};

export const BENEFIT_TIERS: BenefitTier[] = ["basic", "standard", "premium", "enterprise"];
