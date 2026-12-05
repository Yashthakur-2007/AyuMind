
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'

const pageDetails = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Welcome back! Here is your clinical workspace overview.',
  },
  '/documents': {
    title: 'Documents',
    subtitle: 'Manage and review your uploaded clinical documents.',
  },
  '/analysis': {
    title: 'Document Analysis',
    subtitle: 'Analyze clinical documents using AI-powered intelligence.',
  },
  '/reports': {
    title: 'Audit Reports',
    subtitle: 'Review findings and clinical audit summaries.',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Manage your workspace preferences.',
  },
}

export default function DashboardLayout() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const currentPage =
    pageDetails[location.pathname] || pageDetails['/']

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <div className="flex min-h-screen bg-slate-50">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar
          title={currentPage.title}
          subtitle={currentPage.subtitle}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="w-full flex-1 p-4 sm:p-6 xl:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
