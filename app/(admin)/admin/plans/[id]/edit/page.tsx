export default function AdminEditPlanPage({ params }: { params: { id: string } }) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Edit Plan {params.id}</h1>
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <form className="grid gap-4 md:grid-cols-2">
          <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Plan name" />
          <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Tier" />
          <button className="md:col-span-2 rounded-full bg-sky-500 px-4 py-2 text-sm text-white">Update plan</button>
        </form>
      </div>
    </div>
  );
}
