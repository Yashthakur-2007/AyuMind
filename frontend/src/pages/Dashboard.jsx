
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FileText,
  Database,
  Server,
  Upload,
  ArrowUpRight,
  FileSearch,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  LoaderCircle,
  HardDrive,
} from 'lucide-react'
import { getDocuments } from '../services/api'
import AnimatedNumber from '../components/AnimatedNumber'

export default function Dashboard() {
  const navigate = useNavigate()

  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [backendConnected, setBackendConnected] = useState(false)

  const loadDashboard = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const response = await getDocuments()
      setDocuments(response.data.documents || [])
      setBackendConnected(true)
    } catch (err) {
      setBackendConnected(false)
      setError(
        err.response?.data?.detail ||
        'Unable to connect to the backend.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const totalDocuments = documents.length

  const totalStorage = documents.reduce(
    (total, document) => total + (document.file_size || 0),
    0
  )

  const formatStorage = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const stats = [
  {
    title: 'Total Documents',
    value: loading ? '—' : totalDocuments,
    numeric: !loading,
    description: 'Uploaded PDF documents',
    icon: FileText,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    title: 'Storage Used',
    value: loading ? '—' : totalStorage,
    numeric: !loading,
    format: true,
    description: 'Total uploaded file size',
    icon: Database,
    color: 'bg-teal-50 text-teal-600',
  },
  {
    title: 'Available for Analysis',
    value: loading ? '—' : totalDocuments,
    numeric: !loading,
    description: 'Documents available in workspace',
    icon: FileSearch,
    color: 'bg-purple-50 text-purple-600',
  },
  {
    title: 'Backend Connection',
    value: loading
      ? 'Checking...'
      : backendConnected
        ? 'Connected'
        : 'Disconnected',
    description: 'API server status',
    icon: Server,
    color: backendConnected
      ? 'bg-green-50 text-green-600'
      : 'bg-red-50 text-red-600',
  },
]

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Welcome to AyuMind 👋
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Here's an overview of your clinical document workspace.
          </p>
        </div>

        <button
          onClick={() => navigate('/documents')}
          className="flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
        >
          <Upload size={18} />
          Upload Document
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>
                <div className={`rounded-lg p-3 ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-slate-800">
                {stat.numeric ? (
                  <AnimatedNumber
                    value={stat.value}
                    duration={1400}
                    format={stat.format ? formatStorage : undefined}
                  />
                ) : (
                  stat.value
                )}
              </h2>

              <p className="mt-2 text-xs text-slate-500">
                {stat.description}
              </p>
            </div>
          )
        })}
      </section>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <XCircle size={20} />
          {error}
        </div>
      )}

      {/* Documents */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-slate-800">
              Recent Documents
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Your uploaded clinical documents
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => loadDashboard(true)}
              disabled={refreshing || loading}
              className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-teal-600 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            <button
              onClick={() => navigate('/documents')}
              className="flex items-center gap-1 text-sm font-semibold text-teal-600 hover:text-teal-700"
            >
              View all <ArrowUpRight size={16} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500">
            <LoaderCircle className="animate-spin" size={20} />
            Loading documents...
          </div>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <FileText size={36} className="text-slate-300" />
            <p className="mt-3 font-semibold text-slate-700">
              No documents uploaded yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Upload a PDF to start using AyuMind.
            </p>
            <button
              onClick={() => navigate('/documents')}
              className="mt-4 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
            >
              Upload your first document
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Document</th>
                  <th className="px-5 py-4 font-semibold">File Size</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {documents.slice(0, 5).map((document) => (
                  <tr
                    key={document.document_id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-teal-50 p-2 text-teal-600">
                          <FileText size={19} />
                        </div>
                        <div>
                          <p className="whitespace-nowrap text-sm font-semibold text-slate-700">
                            {document.filename}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            PDF Document
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                      {formatStorage(document.file_size || 0)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        <CheckCircle2
                          size={12}
                          className="mr-1 inline"
                        />
                        Uploaded
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 font-bold text-slate-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            onClick={() => navigate('/documents')}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-teal-300 hover:shadow-sm"
          >
            <div className="rounded-lg bg-teal-50 p-3 text-teal-600">
              <Upload size={22} />
            </div>
            <div>
              <p className="font-semibold text-slate-700">
                Upload Document
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Add a new clinical PDF
              </p>
            </div>
          </button>

          <button
            onClick={() => navigate('/analysis')}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-blue-300 hover:shadow-sm"
          >
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <FileSearch size={22} />
            </div>
            <div>
              <p className="font-semibold text-slate-700">
                Analyze Documents
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Ask questions about documents
              </p>
            </div>
          </button>

          <button
            onClick={() => navigate('/reports')}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-purple-300 hover:shadow-sm"
          >
            <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
              <ClipboardCheck size={22} />
            </div>
            <div>
              <p className="font-semibold text-slate-700">
                View Audit Reports
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Generate documentation audits
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Backend Status */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className={`rounded-lg p-3 ${
            backendConnected
              ? 'bg-green-50 text-green-600'
              : 'bg-red-50 text-red-600'
          }`}>
            <HardDrive size={21} />
          </div>
          <div>
            <p className="font-semibold text-slate-700">
              System Status
            </p>
            <p className="text-xs text-slate-500">
              Backend API connectivity
            </p>
          </div>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          backendConnected
            ? 'bg-green-50 text-green-700'
            : 'bg-red-50 text-red-700'
        }`}>
          {loading ? 'Checking...' : backendConnected ? 'Connected' : 'Disconnected'}
        </span>
      </section>
    </div>
  )
}
