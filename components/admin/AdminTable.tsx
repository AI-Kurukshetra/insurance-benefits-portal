import { ReactNode } from "react";

export default function AdminTable({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-slate-400">
          <tr>
            {headers.map((header) => (
              <th key={header} className="pb-3">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-slate-700">{children}</tbody>
      </table>
    </div>
  );
}
