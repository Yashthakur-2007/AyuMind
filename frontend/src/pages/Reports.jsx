
import { useEffect, useState } from 'react'
import {
  FileText,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ClipboardCheck,
  LoaderCircle,
} from 'lucide-react'
import api, { getDocuments } from '../services/api'

export default function Reports() {
  const [documents, setDocuments] = useState([])
  const [selectedDocument, setSelectedDocument] = useState('')
  const [report, setReport] = useState(null)
  const [loadingDocuments, setLoadingDocuments] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  const loadDocuments = async () => {
    try {
      setLoadingDocuments(true)
      setError('')

      const response = await getDocuments()
      const availableDocuments = response.data.documents || []

      setDocuments(availableDocuments)

      if (
        selectedDocument &&
        !availableDocuments.some(
          (document) => document.document_id === selectedDocument
        )
      ) {
        setSelectedDocument('')
        setReport(null)
      }
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Failed to load uploaded documents.'
      )
    } finally {
      setLoadingDocuments(false)
    }
  }

  useEffect(() => {
    loadDocuments()
  }, [])

  const generateAudit = async () => {
    if (!selectedDocument) return

    try {
      setGenerating(true)
      setError('')
      setReport(null)

      const response = await api.post('/audit', {
        document_id: selectedDocument,
      })

      setReport(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Failed to generate the audit report.'
      )
    } finally {
      setGenerating(false)
    }
  }

  const statusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'clear':
      case 'present':
        return 'bg-green-100 text-green-700'
      case 'needs review':
      case 'missing':
        return 'bg-amber-100 text-amber-700'
      case 'incomplete':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-slate-100 text-slate-700'
    }
  }

  const severityStyle = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-700'
      case 'medium':
        return 'bg-amber-100 text-amber-700'
      case 'low':
        return 'bg-teal-100 text-teal-700'
      default:
        return 'bg-slate-100 text-slate-700'
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 KB'
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return (
    <div className="space-y-6">
      {/* Document selection */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-lg bg-teal-50 p-3">
            <ClipboardCheck className="h-6 w-6 text-teal-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Document Audit
            </h2>
            <p className="text-sm text-slate-500">
              Generate an automated documentation-quality audit.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={selectedDocument}
            onChange={(event) => {
              setSelectedDocument(event.target.value)
              setReport(null)
              setError('')
            }}
            disabled={loadingDocuments || generating}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
          >
            <option value="">
              {loadingDocuments
                ? 'Loading documents...'
                : 'Select a document to audit'}
            </option>

            {documents.map((document) => (
              <option
                key={document.document_id}
                value={document.document_id}
              >
                {document.filename}
              </option>
            ))}
          </select>

          <button
            onClick={generateAudit}
            disabled={!selectedDocument || generating || loadingDocuments}
            className="flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {generating ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                Generate Audit
              </>
            )}
          </button>

          <button
            onClick={loadDocuments}
            disabled={loadingDocuments || generating}
            title="Refresh documents"
            className="flex items-center justify-center rounded-lg border border-slate-300 px-4 py-3 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loadingDocuments ? 'animate-spin' : ''}`}
            />
          </button>
        </div>

        {!loadingDocuments && documents.length === 0 && (
          <p className="mt-3 text-sm text-slate-500">
            No uploaded documents found. Upload a PDF first from the Documents page.
          </p>
        )}

        {selectedDocument && (
          <p className="mt-3 text-xs text-slate-400">
            Selected document:{' '}
            {documents.find(
              (document) => document.document_id === selectedDocument
            )?.filename}
          </p>
        )}
      </section>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      {/* Loading */}
      {generating && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
          <LoaderCircle className="mb-4 h-10 w-10 animate-spin text-teal-600" />
          <p className="font-medium text-slate-700">
            Auditing your document...
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Evaluating documentation fields and checking for potential issues.
          </p>
        </div>
      )}

      {/* Audit report */}
      {report && !generating && (
        <div className="space-y-6">
          {/* Summary */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">Audit result</p>
                <h2 className="mt-1 text-xl font-semibold text-slate-800">
                  {report.document_type}
                </h2>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${statusStyle(report.overall_status)}`}
              >
                {report.overall_status}
              </span>
            </div>

            <p className="text-sm leading-6 text-slate-600">
              {report.summary}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Total findings</p>
                <p className="mt-1 text-2xl font-bold text-slate-800">
                  {report.total_findings}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Items assessed</p>
                <p className="mt-1 text-2xl font-bold text-slate-800">
                  {report.assessment_coverage?.assessed ?? 0}/
                  {report.assessment_coverage?.total ?? 0}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Assessment coverage</p>
                <p className="mt-1 text-2xl font-bold text-slate-800">
                  {report.assessment_coverage?.percentage ?? 0}%
                </p>
              </div>
            </div>
          </section>

          {/* Findings */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <h3 className="text-lg font-semibold text-slate-800">
                Audit Findings
              </h3>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {report.findings?.length || 0}
              </span>
            </div>

            {report.findings?.length > 0 ? (
              <div className="space-y-4">
                {report.findings.map((finding, index) => (
                  <div
                    key={`${finding.title}-${index}`}
                    className="rounded-lg border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-semibold text-slate-800">
                        {finding.title}
                      </h4>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${severityStyle(finding.severity)}`}
                      >
                        {finding.severity}
                      </span>
                    </div>

                    <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-400">
                      {finding.category}
                    </p>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {finding.description}
                    </p>

                    {finding.evidence?.length > 0 && (
                      <div className="mt-3 rounded-lg bg-slate-50 p-3">
                        <p className="mb-1 text-xs font-semibold text-slate-500">
                          Supporting evidence
                        </p>
                        {finding.evidence.map((item, evidenceIndex) => (
                          <p
                            key={evidenceIndex}
                            className="text-sm text-slate-600"
                          >
                            {typeof item === 'string'
                              ? item
                              : item.text || JSON.stringify(item)}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg bg-green-50 p-6 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-green-600" />
                <p className="mt-2 font-medium text-green-800">
                  No documentation issues detected.
                </p>
              </div>
            )}
          </section>

          {/* Checklist */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <FileText className="h-5 w-5 text-teal-600" />
              <h3 className="text-lg font-semibold text-slate-800">
                Documentation Checklist
              </h3>
            </div>

            <div className="space-y-3">
              {report.checks?.map((check, index) => {
                const isPresent = check.status === 'present'

                return (
                  <div
                    key={`${check.item}-${index}`}
                    className="flex items-start gap-3 rounded-lg border border-slate-100 p-4"
                  >
                    {isPresent ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-slate-800">
                          {check.item}
                        </p>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(check.status)}`}
                        >
                          {check.status.replace('_', ' ')}
                        </span>
                      </div>

                      {check.evidence && (
                        <p className="mt-2 break-words text-sm text-slate-500">
                          Evidence: {check.evidence}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Limitations */}
          {report.limitations?.length > 0 && (
            <section className="rounded-xl border border-amber-200 bg-amber-50 p-6">
              <h3 className="font-semibold text-amber-900">
                Important Limitations
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-amber-800">
                {report.limitations.map((limitation, index) => (
                  <li key={index}>{limitation}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

