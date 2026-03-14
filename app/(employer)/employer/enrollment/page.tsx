export default function EmployerEnrollmentPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Enrollment</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-sm text-slate-600">Open enrollment runs Nov 1 - Dec 15, 2026.</p>
        <button className="mt-4 rounded-full bg-sky-500 px-4 py-2 text-sm text-white">Send reminder</button>
      </div>
    </div>
  );
}
