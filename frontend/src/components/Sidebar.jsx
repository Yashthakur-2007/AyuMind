
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Files,
  ScanSearch,
  ClipboardList,
  Settings,
  Activity,
  ShieldCheck,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Documents', path: '/documents', icon: Files },
  { name: 'Analysis', path: '/analysis', icon: ScanSearch },
  { name: 'Audit Reports', path: '/reports', icon: ClipboardList },
  { name: 'Settings', path: '/settings', icon: Settings },
]

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0
        flex-col bg-slate-950 px-5 py-6 text-white
        transition-transform duration-300
        lg:sticky lg:top-0 lg:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
    >
      <div className="mb-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500">
          <Activity size={23} />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wide">AyuMind</h1>
          <p className="text-xs text-slate-400">Clinical Intelligence</p>
        </div>
      </div>

      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Workspace
      </p>

      <nav className="flex-1 space-y-2">
        {navigation.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-teal-500/15 text-teal-400'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon size={19} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="mb-2 flex items-center gap-2 text-teal-400">
          <ShieldCheck size={18} />
          <span className="text-sm font-semibold">Document Workspace</span>
        </div>
        <p className="text-xs leading-relaxed text-slate-400">
          Manage uploaded clinical documents, analyze their contents, and review audit results.
        </p>
      </div>
    </aside>
  )
}
