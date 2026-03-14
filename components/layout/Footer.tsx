export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-slate-500">
        <div className="flex flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
          <div>© {new Date().getFullYear()} BeamCare — Employee Benefits</div>
          <div className="flex gap-4">
            <a href="/privacy" className="hover:text-slate-700">Privacy</a>
            <a href="/terms" className="hover:text-slate-700">Terms</a>
            <a href="/support" className="hover:text-slate-700">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
