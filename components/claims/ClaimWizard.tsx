"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CLAIM_TYPES_BY_PLAN_TYPE } from "../../lib/constants";
import type { EnrollmentWithPlan } from "../../lib/types";
import { formatCurrency } from "../../lib/utils";
import { useCreateClaim } from "../../hooks/useClaims";
import { useEnrollments } from "../../hooks/useEnrollments";
import { useUploadReceipt } from "../../hooks/useReceipts";
import ConfettiBurst from "../shared/ConfettiBurst";

const claimFormSchema = z.object({
  enrollment_id: z.string().uuid("Select an enrollment"),
  plan_id: z.string().uuid(),
  claim_type: z.string().min(2, "Claim type required"),
  service_date: z.string().min(1, "Service date required"),
  provider_name: z.string().optional(),
  amount_billed: z.preprocess((value) => Number(value), z.number().positive("Enter amount billed")),
});

type ClaimForm = z.infer<typeof claimFormSchema>;

const STEP_FIELDS: Array<Array<keyof ClaimForm>> = [
  ["enrollment_id", "claim_type"],
  ["service_date", "provider_name", "amount_billed"],
  [],
];

export default function ClaimWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [confetti, setConfetti] = useState(false);
  const { data: enrollmentData, isLoading: enrollmentsLoading } = useEnrollments("active");
  const enrollments = enrollmentData?.data ?? [];

  const { mutateAsync: createClaim, isPending } = useCreateClaim();
  const { mutateAsync: uploadReceipt, isPending: uploadingReceipt } = useUploadReceipt();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<ClaimForm>({
    resolver: zodResolver(claimFormSchema),
    defaultValues: {
      enrollment_id: "",
      plan_id: "",
      claim_type: "",
      service_date: "",
      provider_name: "",
      amount_billed: 0,
    },
  });

  const enrollmentId = watch("enrollment_id");
  const selectedEnrollment = useMemo(
    () => enrollments.find((item) => item.id === enrollmentId),
    [enrollments, enrollmentId]
  );

  useEffect(() => {
    if (selectedEnrollment?.plan_id) {
      setValue("plan_id", selectedEnrollment.plan_id, { shouldValidate: true });
    }
  }, [selectedEnrollment, setValue]);

  const claimTypes = selectedEnrollment
    ? CLAIM_TYPES_BY_PLAN_TYPE[selectedEnrollment.plan.type]
    : [];

  const canContinue = step < STEP_FIELDS.length - 1;

  const handleNext = async () => {
    const fields = STEP_FIELDS[step];
    const isValid = await trigger(fields);
    if (!isValid) return;
    setStep((prev) => Math.min(prev + 1, STEP_FIELDS.length - 1));
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const onSubmit = async (values: ClaimForm) => {
    try {
      const response = await createClaim(values);
      if (receiptFile) {
        await uploadReceipt({ claimId: response.data.id, file: receiptFile });
      }
      setConfetti(true);
      toast.success("Claim submitted successfully");
      router.push(`/claims/${response.data.id}`);
    } catch (error) {
      toast.error("Unable to submit claim. Please try again.");
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <ConfettiBurst trigger={confetti} />
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">Claim wizard</p>
          <h2 className="text-xl font-semibold text-slate-900">Submit a new claim</h2>
        </div>
        <div className="text-xs text-slate-500">Step {step + 1} of {STEP_FIELDS.length}</div>
      </div>

      {enrollmentsLoading ? (
        <p className="mt-6 text-sm text-slate-500">Loading your enrollments</p>
      ) : enrollments.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
          You need an active enrollment to submit a claim.
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-6">
          <div className="animate-[stepEnter_0.35s_ease]">
            {step === 0 && (
              <div className="grid gap-4 md:grid-cols-2" data-testid="claim-step-1">
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Coverage</label>
                  <select
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    {...register("enrollment_id")}
                    data-testid="claim-enrollment"
                  >
                    <option value="">Select a plan</option>
                    {enrollments.map((item: EnrollmentWithPlan) => (
                      <option key={item.id} value={item.id}>
                        {item.plan.name} · {formatCurrency(item.premium_amount)} / mo
                      </option>
                    ))}
                  </select>
                  {errors.enrollment_id && (
                    <p className="mt-1 text-xs text-rose-500">{errors.enrollment_id.message}</p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Claim type</label>
                  <select
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    {...register("claim_type")}
                    data-testid="claim-type"
                  >
                    <option value="">Choose a type</option>
                    {claimTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {errors.claim_type && <p className="mt-1 text-xs text-rose-500">{errors.claim_type.message}</p>}
                </div>
              </div>
            )}
            {step === 1 && (
              <div className="grid gap-4 md:grid-cols-2" data-testid="claim-step-2">
                <div>
                  <label className="text-sm font-medium text-slate-700">Service date</label>
                  <input
                    type="date"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    {...register("service_date")}
                    data-testid="claim-service-date"
                  />
                  {errors.service_date && <p className="mt-1 text-xs text-rose-500">{errors.service_date.message}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Amount billed</label>
                  <input
                    type="number"
                    step="0.01"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    {...register("amount_billed", { valueAsNumber: true })}
                    data-testid="claim-amount"
                  />
                  {errors.amount_billed && <p className="mt-1 text-xs text-rose-500">{errors.amount_billed.message}</p>}
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-slate-700">Provider name</label>
                  <input
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    {...register("provider_name")}
                    placeholder="BrightSmile Dental"
                    data-testid="claim-provider"
                  />
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="space-y-4" data-testid="claim-step-3">
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  Upload a receipt or EOB to speed up review. PDF or image files accepted.
                </div>
                <input
                  type="file"
                  onChange={(event) => setReceiptFile(event.target.files?.[0] ?? null)}
                  data-testid="claim-receipt"
                />
                {receiptFile && (
                  <p className="text-xs text-slate-500">Attached: {receiptFile.name}</p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 0}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 disabled:opacity-50"
              data-testid="claim-back"
            >
              Back
            </button>
            {canContinue ? (
              <button
                type="button"
                onClick={handleNext}
                className="rounded-full bg-sky-500 px-4 py-2 text-sm text-white"
                data-testid="claim-next"
              >
                Continue
              </button>
            ) : (
              <button
                type="submit"
                disabled={isPending || uploadingReceipt}
                className="rounded-full bg-sky-600 px-4 py-2 text-sm text-white disabled:opacity-60"
                data-testid="claim-submit"
              >
                {isPending ? "Submitting" : "Submit claim"}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
