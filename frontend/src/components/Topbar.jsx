
import { Menu, Activity } from 'lucide-react'

export default function Topbar({ title, subtitle, onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-slate-800 sm:text-xl">
            {title}
          </h2>
          <p className="mt-1 hidden text-sm text-slate-500 sm:block">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 border-l border-slate-200 pl-3 sm:pl-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-700">
          AM
        </div>

        <div className="hidden sm:block">
          <p className="text-sm font-semibold text-slate-800">
            Admin User
          </p>
          <p className="text-xs text-slate-500">Administrator</p>
        </div>

        <Activity size={18} className="hidden text-teal-600 sm:block" />
      </div>
    </header>
  )
}
