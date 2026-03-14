export type UserRole = "guest" | "member" | "employer" | "broker" | "admin" | "provider";
export type PlanType =
  | "dental"
  | "vision"
  | "life"
  | "disability"
  | "accident"
  | "hospital_indemnity"
  | "critical_illness"
  | "supplemental";
export type BenefitTier = "basic" | "standard" | "premium" | "enterprise";
export type DependentRelationship = "spouse" | "child" | "domestic_partner" | "parent" | "other";
export type BeneficiaryRelationship =
  | "spouse"
  | "child"
  | "parent"
  | "sibling"
  | "other"
  | "trust"
  | "estate";
export type CoverageType = "individual" | "employee_spouse" | "employee_children" | "family";
export type EnrollmentStatus = "active" | "pending" | "cancelled" | "expired" | "suspended";
export type EnrollmentPeriod = "open" | "qualifying_event" | "new_hire" | "auto_renew";
export type ClaimStatus =
  | "submitted"
  | "received"
  | "in_review"
  | "approved"
  | "rejected"
  | "paid"
  | "appealed";
export type ClaimSubmittedBy = "member" | "provider" | "system";
export type ClaimReceiptFileType = "pdf" | "jpg" | "jpeg" | "png" | "webp";
export type DocumentCategory = "policy" | "eob" | "claim_attachment" | "id_card" | "general" | "compliance";
export type NotificationType =
  | "claim_submitted"
  | "claim_received"
  | "claim_in_review"
  | "claim_approved"
  | "claim_rejected"
  | "claim_paid"
  | "enrollment_confirmed"
  | "enrollment_expiring"
  | "enrollment_cancelled"
  | "plan_added"
  | "payment_due"
  | "deductible_met"
  | "oop_max_met"
  | "dependent_added"
  | "welcome"
  | "plan_expiry_30"
  | "plan_expiry_7"
  | "feedback_request"
  | "system";
export type ProviderType = "dental" | "vision" | "medical" | "hospital";
export type WellnessPerkStatus = "available" | "claimed" | "processing" | "shipped" | "delivered";
export type BillingStatus = "pending" | "paid" | "overdue" | "waived";

export const USER_ROLES = ["guest", "member", "employer", "broker", "admin", "provider"] as const;
export const PLAN_TYPES = [
  "dental",
  "vision",
  "life",
  "disability",
  "accident",
  "hospital_indemnity",
  "critical_illness",
  "supplemental",
] as const;
export const CLAIM_STATUSES = [
  "submitted",
  "received",
  "in_review",
  "approved",
  "rejected",
  "paid",
  "appealed",
] as const;
export const ENROLLMENT_STATUSES = ["active", "pending", "cancelled", "expired", "suspended"] as const;
export const COVERAGE_TYPES = ["individual", "employee_spouse", "employee_children", "family"] as const;

export interface ApiResponse<T> {
  data: T | null;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  page: number;
  pageSize: number;
  total: number;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  member_id: string | null;
  department: string | null;
  job_title: string | null;
  date_of_birth: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  hipaa_consent: boolean;
  hipaa_consented_at: string | null;
  onboarding_complete: boolean;
  notification_prefs: NotificationPreferences;
  created_at: string;
  updated_at: string;
}

export interface EmployerGroup {
  id: string;
  name: string;
  industry: string | null;
  employee_count: number | null;
  contact_email: string | null;
  contact_phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  group_number: string;
  admin_user_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface OpenEnrollmentWindow {
  id: string;
  employer_group_id: string;
  year: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
  notes: string | null;
  created_at: string;
}

export interface Plan {
  id: string;
  name: string;
  slug: string;
  type: PlanType;
  tier: BenefitTier;
  coverage_network: string;
  description: string | null;
  short_description: string | null;
  coverage_details: Record<string, string | number | boolean>;
  highlights: string[];
  premium_individual: number;
  premium_family: number;
  duration_months: number;
  waiting_period_days: number;
  max_coverage: number | null;
  deductible: number | null;
  out_of_pocket_max: number | null;
  network_size: number | null;
  document_url: string | null;
  document_name: string | null;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  tags: string[];
  recommendation_score: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Dependent {
  id: string;
  member_id: string;
  full_name: string;
  relationship: DependentRelationship;
  date_of_birth: string;
  gender: "male" | "female" | "non_binary" | "prefer_not_to_say";
  ssn_last4: string | null;
  is_active: boolean;
  verification_status: "pending" | "verified" | "rejected";
  added_at: string;
  updated_at: string;
}

export interface Beneficiary {
  id: string;
  member_id: string;
  enrollment_id: string | null;
  full_name: string;
  relationship: BeneficiaryRelationship;
  percentage: number;
  is_primary: boolean;
  date_of_birth: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export interface Enrollment {
  id: string;
  member_id: string;
  plan_id: string;
  group_id: string | null;
  coverage_type: CoverageType;
  status: EnrollmentStatus;
  enrolled_at: string;
  effective_date: string;
  termination_date: string | null;
  expires_at: string | null;
  premium_amount: number;
  deductible_used: number;
  oop_used: number;
  enrollment_period: EnrollmentPeriod;
  qualifying_event_type: string | null;
  is_primary_insurance: boolean;
  other_insurance_name: string | null;
  auto_renew: boolean;
  notes: string | null;
}

export interface ClaimLineItem {
  code: string;
  description: string;
  amount_billed: number;
  amount_covered: number;
}

export interface Claim {
  id: string;
  claim_number: string;
  member_id: string;
  enrollment_id: string;
  plan_id: string;
  plan_type: PlanType;
  status: ClaimStatus;
  claim_type: string;
  service_date: string;
  service_end_date: string | null;
  provider_name: string | null;
  provider_npi: string | null;
  facility_name: string | null;
  diagnosis_codes: string[];
  procedure_codes: string[];
  line_items: ClaimLineItem[];
  amount_billed: number;
  amount_covered: number | null;
  deductible_applied: number;
  amount_approved: number | null;
  member_liability: number | null;
  coinsurance_pct: number | null;
  submitted_by: ClaimSubmittedBy;
  admin_notes: string | null;
  rejection_reason: string | null;
  appeal_notes: string | null;
  eob_url: string | null;
  estimated_decision_date: string | null;
  processed_at: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClaimReceipt {
  id: string;
  claim_id: string;
  uploaded_by: string;
  file_name: string;
  file_url: string;
  storage_path: string;
  file_type: ClaimReceiptFileType;
  file_size: number;
  thumbnail_url: string | null;
  description: string | null;
  uploaded_at: string;
}

export interface Document {
  id: string;
  owner_id: string;
  plan_id: string | null;
  claim_id: string | null;
  name: string;
  description: string | null;
  file_url: string;
  storage_path: string;
  file_type: string;
  file_size: number;
  category: DocumentCategory;
  is_public: boolean;
  uploaded_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  metadata: Record<string, string | number | boolean>;
  is_read: boolean;
  created_at: string;
}

export interface Provider {
  id: string;
  npi: string | null;
  name: string;
  specialty: string | null;
  type: ProviderType;
  accepting_new: boolean;
  rating: number;
  review_count: number;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  phone: string | null;
  website: string | null;
  languages: string[];
  insurances: string[];
  latitude: number | null;
  longitude: number | null;
  office_hours: Record<string, string>;
  is_credentialed: boolean;
  network_effective_date: string;
  is_active: boolean;
  created_at: string;
}

export interface WellnessPerk {
  id: string;
  member_id: string;
  perk_type: string;
  title: string;
  description: string | null;
  status: WellnessPerkStatus;
  points_required: number;
  claimed_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  tracking_number: string | null;
  created_at: string;
}

export interface WellnessPoints {
  id: string;
  member_id: string;
  total_points: number;
  points_this_year: number;
  badges: string[];
  last_activity: string | null;
  updated_at: string;
}

export interface BillingRecord {
  id: string;
  member_id: string;
  enrollment_id: string;
  billing_period_start: string;
  billing_period_end: string;
  amount_due: number;
  amount_paid: number;
  status: BillingStatus;
  payment_method: string;
  paid_at: string | null;
  due_date: string;
  invoice_number: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_role: UserRole | null;
  actor_email: string | null;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  old_values: Record<string, string | number | boolean> | null;
  new_values: Record<string, string | number | boolean> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface NotificationPreferences {
  email_claims: boolean;
  email_enrollment: boolean;
  inapp_all: boolean;
}

export interface EnrollmentWithPlan extends Enrollment {
  plan: Plan;
}

export interface ClaimWithDetails extends Claim {
  plan: Plan;
  receipts: ClaimReceipt[];
}

export interface NotificationWithMeta extends Notification {
  metadata: Record<string, string | number | boolean>;
}

export interface ChartDataPoint {
  name: string;
  value: number;
}

export interface TrendPoint {
  date: string;
  count: number;
}

export interface PlanFormValues {
  name: string;
  type: PlanType;
  tier: BenefitTier;
  short_description: string;
  description: string;
  premium_individual: number;
  premium_family: number;
  deductible: number;
  out_of_pocket_max: number;
  max_coverage: number;
  coverage_network: string;
  highlights: string[];
  tags: string[];
  recommendation_score: number;
  is_active: boolean;
  is_featured: boolean;
}

export interface EnrollmentFormValues {
  plan_id: string;
  coverage_type: CoverageType;
  dependents?: string[];
}

export interface ClaimFormValues {
  enrollment_id: string;
  plan_id: string;
  claim_type: string;
  service_date: string;
  service_end_date?: string;
  provider_name?: string;
  amount_billed: number;
  line_items?: ClaimLineItem[];
}

export interface DependentFormValues {
  full_name: string;
  relationship: DependentRelationship;
  date_of_birth: string;
  gender: Dependent["gender"];
}

export interface BeneficiaryFormValues {
  full_name: string;
  relationship: BeneficiaryRelationship;
  percentage: number;
  is_primary: boolean;
}

export interface FeedbackFormValues {
  claim_id: string;
  rating: number;
  comment?: string;
}

export interface DashboardStat {
  label: string;
  value: string;
  trend?: string;
}

export interface PlanCardProps {
  plan: Plan;
  ctaLabel?: string;
  onSelect?: (plan: Plan) => void;
}

export interface ClaimCardProps {
  claim: Claim;
  onView?: (claim: Claim) => void;
}

export interface ProviderCardProps {
  provider: Provider;
  onSelect?: (provider: Provider) => void;
}

export interface NotificationItemProps {
  notification: Notification;
  onRead?: (id: string) => void;
}

export interface DigitalIdCardProps {
  profile: Profile;
  enrollments: EnrollmentWithPlan[];
}

export interface StatusBadgeProps {
  label: string;
  color: string;
  bgColor: string;
}

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}
