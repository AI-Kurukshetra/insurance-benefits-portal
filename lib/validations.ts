import { z } from "zod";

const passwordSchema = z.string().min(8, "Password must be at least 8 characters");

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: passwordSchema,
});

export const signupSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email"),
  password: passwordSchema,
  role: z.enum(["member", "employer", "broker", "admin", "provider"]).default("member"),
  hipaa_consent: z.boolean().default(false),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

export const resetPasswordSchema = z.object({
  password: passwordSchema,
  confirm_password: passwordSchema,
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords do not match",
  path: ["confirm_password"],
});

export const enrollSchema = z.object({
  plan_id: z.string().uuid("Invalid plan"),
  coverage_type: z.enum(["individual", "employee_spouse", "employee_children", "family"]),
});

export const cancelEnrollmentSchema = z.object({
  enrollment_id: z.string().uuid("Invalid enrollment"),
  reason: z.string().min(3).optional(),
});

export const claimSchema = z.object({
  enrollment_id: z.string().uuid("Invalid enrollment"),
  plan_id: z.string().uuid("Invalid plan"),
  claim_type: z.string().min(2, "Claim type required"),
  service_date: z.string().min(1, "Service date required"),
  service_end_date: z.string().optional(),
  provider_name: z.string().optional(),
  amount_billed: z.number().positive("Amount must be greater than 0"),
  line_items: z
    .array(
      z.object({
        code: z.string().min(3),
        description: z.string().min(2),
        amount_billed: z.number().positive(),
        amount_covered: z.number().nonnegative(),
      })
    )
    .optional(),
});

export const addDependentSchema = z.object({
  full_name: z.string().min(2, "Full name required"),
  relationship: z.enum(["spouse", "child", "domestic_partner", "parent", "other"]),
  date_of_birth: z.string().min(1, "Date of birth required"),
  gender: z.enum(["male", "female", "non_binary", "prefer_not_to_say"]),
}).refine((data) => {
  if (data.relationship !== "child") return true;
  const dob = new Date(data.date_of_birth);
  const now = new Date();
  const age = now.getFullYear() - dob.getFullYear() - (now < new Date(now.getFullYear(), dob.getMonth(), dob.getDate()) ? 1 : 0);
  return age <= 26;
}, {
  message: "Child dependents must be 26 or younger",
  path: ["date_of_birth"],
});

export const addBeneficiarySchema = z.object({
  full_name: z.string().min(2, "Full name required"),
  relationship: z.enum(["spouse", "child", "parent", "sibling", "other", "trust", "estate"]),
  percentage: z.number().min(0).max(100),
  is_primary: z.boolean().default(true),
});

export const updateProfileSchema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
});

export const updateNotificationPrefsSchema = z.object({
  email_claims: z.boolean(),
  email_enrollment: z.boolean(),
  inapp_all: z.boolean(),
});

export const createPlanSchema = z.object({
  name: z.string().min(2),
  type: z.enum(["dental", "vision", "life", "disability", "accident", "hospital_indemnity", "critical_illness", "supplemental"]),
  tier: z.enum(["basic", "standard", "premium", "enterprise"]),
  short_description: z.string().min(10),
  description: z.string().min(20),
  premium_individual: z.number().positive(),
  premium_family: z.number().positive(),
  deductible: z.number().nonnegative(),
  out_of_pocket_max: z.number().nonnegative(),
  max_coverage: z.number().nonnegative(),
  coverage_network: z.string().min(2),
  highlights: z.array(z.string().min(3)).min(1),
  tags: z.array(z.string().min(2)).optional(),
  recommendation_score: z.number().min(0).max(100),
  is_active: z.boolean(),
  is_featured: z.boolean(),
});

export const updatePlanSchema = createPlanSchema.partial().extend({
  id: z.string().uuid(),
});

export const uploadDocumentSchema = z.object({
  name: z.string().min(2),
  category: z.enum(["policy", "eob", "claim_attachment", "id_card", "general", "compliance"]),
});

export const receiptUploadSchema = z.object({
  claim_id: z.string().uuid(),
  description: z.string().optional(),
});

export const claimReviewSchema = z.object({
  status: z.enum(["approved", "rejected", "paid", "appealed", "in_review", "received"]),
  admin_notes: z.string().optional(),
  rejection_reason: z.string().optional(),
});

export const feedbackSchema = z.object({
  claim_id: z.string().uuid(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(3).optional(),
});
