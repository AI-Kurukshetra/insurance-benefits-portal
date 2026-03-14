export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-slate-50 to-sky-50">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 rounded-full border-4 border-sky-200 border-t-sky-500 animate-spin" />
        <p className="text-sm text-slate-500">Loading BeamCare...</p>
      </div>
    </div>
  );
}
