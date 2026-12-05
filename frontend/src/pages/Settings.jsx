
import { useEffect, useState } from 'react'
import {
  Settings as SettingsIcon,
  Server,
  BrainCircuit,
  FileText,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Info,
} from 'lucide-react'
import api from '../services/api'

export default function Settings() {
  const [connectionStatus, setConnectionStatus] = useState('checking')
  const [checking, setChecking] = useState(false)

  const checkConnection = async () => {
    try {
      setChecking(true)
      setConnectionStatus('checking')

      await api.get('/documents')
      setConnectionStatus('connected')
    } catch {
      setConnectionStatus('disconnected')
    } finally {
      setChecking(false)
    }
  }

  useEffect(() => {
    checkConnection()
  }, [])

  const settings = [
    {
      title: 'Application',
      icon: SettingsIcon,
      items: [
        { label: 'Application name', value: 'AyuMind' },
        { label: 'Version', value: '1.0.0' },
        { label: 'Platform', value: 'Web Application' },
      ],
    },
    {
      title: 'AI Configuration',
      icon: BrainCircuit,
      items: [
        { label: 'Language model', value: 'MedGemma 4B' },
        { label: 'Inference engine', value: 'Ollama' },
        { label: 'Answer verification', value: 'Evidence-based validation' },
        { label: 'Document auditing', value: 'Rule-based assessment' },
      ],
    },
    {
      title: 'Document Configuration',
      icon: FileText,
      items: [
        { label: 'Supported format', value: 'PDF (.pdf)' },
        { label: 'Maximum upload size', value: '10 MB' },
        { label: 'Document storage', value: 'Local storage' },
        { label: 'Vector database', value: 'ChromaDB' },
      ],
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Application Settings
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          View AyuMind configuration and system information.
        </p>
      </div>

      {/* Backend connection */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-teal-50 p-3">
              <Server className="h-6 w-6 text-teal-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">
                Backend Connection
              </h3>
              <p className="text-sm text-slate-500">
                API server: http://127.0.0.1:8000
              </p>
            </div>
          </div>

          <button
            onClick={checkConnection}
            disabled={checking}
            className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`}
            />
            Check connection
          </button>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          {connectionStatus === 'checking' ? (
            <p className="text-sm text-slate-500">
              Checking backend connection...
            </p>
          ) : connectionStatus === 'connected' ? (
            <div className="flex items-center gap-2 text-sm font-medium text-green-700">
              <CheckCircle2 className="h-5 w-5" />
              Backend is reachable
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm font-medium text-red-700">
              <XCircle className="h-5 w-5" />
              Backend is unreachable
            </div>
          )}
        </div>
      </section>

      {/* Configuration sections */}
      {settings.map((section) => {
        const Icon = section.icon

        return (
          <section
            key={section.title}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-slate-100 p-3">
                <Icon className="h-5 w-5 text-slate-600" />
              </div>
              <h3 className="font-semibold text-slate-800">
                {section.title}
              </h3>
            </div>

            <div className="divide-y divide-slate-100">
              {section.items.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-wrap items-center justify-between gap-2 py-4 first:pt-0 last:pb-0"
                >
                  <span className="text-sm text-slate-500">
                    {item.label}
                  </span>
                  <span className="text-sm font-medium text-slate-800">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )
      })}

      {/* Security notice */}
      <section className="rounded-xl border border-teal-100 bg-teal-50 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
          <div>
            <h3 className="font-semibold text-teal-900">
              Medical Data and Safety
            </h3>
            <p className="mt-1 text-sm leading-6 text-teal-800">
              AyuMind provides automated document analysis and documentation
              quality checks. Its outputs require review by qualified
              healthcare professionals and should not replace clinical
              judgment.
            </p>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Info className="h-4 w-4" />
        These settings display the current application configuration.
      </div>
    </div>
  )
}

