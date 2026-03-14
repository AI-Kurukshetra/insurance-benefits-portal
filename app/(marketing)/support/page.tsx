import { FAQ_ITEMS, SUPPORT_PHONE } from "../../../lib/constants";

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-slate-900">Support</h1>
      <p className="mt-2 text-slate-600">Frequently asked questions and help resources.</p>
      <div className="mt-6 space-y-6">
        {FAQ_ITEMS.map((group) => (
          <div key={group.category}>
            <h2 className="text-lg font-semibold text-slate-900">{group.category}</h2>
            <div className="mt-3 space-y-4">
              {group.items.map((faq) => (
                <div key={faq.question} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="text-base font-semibold text-slate-900">{faq.question}</h3>
                  <p className="mt-2 text-sm text-slate-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Need more help? Call us at {SUPPORT_PHONE}.
      </div>
    </div>
  );
}
