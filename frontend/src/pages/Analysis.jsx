
import { useEffect, useState } from 'react'
import {
  Search,
  BrainCircuit,
  FileText,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  RefreshCw,
} from 'lucide-react'
import { askQuestion, getDocuments } from '../services/api'

export default function Analysis() {
  const [documents, setDocuments] = useState([])
  const [documentId, setDocumentId] = useState('')
  const [query, setQuery] = useState('')

  const [loadingDocuments, setLoadingDocuments] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [expandedSources, setExpandedSources] = useState(true)

  const fetchDocuments = async () => {
    setLoadingDocuments(true)
    setError('')

    try {
      const response = await getDocuments()
      const availableDocuments = response.data.documents || []

      setDocuments(availableDocuments)

      setDocumentId((currentId) => {
        const stillExists = availableDocuments.some(
          (document) => document.document_id === currentId
        )

        return stillExists
          ? currentId
          : availableDocuments[0]?.document_id || ''
      })
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to load uploaded documents.'
      )
    } finally {
      setLoadingDocuments(false)
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

  const handleAnalysis = async (event) => {
    event.preventDefault()

    if (!documentId || !query.trim()) {
      setError('Please select a document and enter your question.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await askQuestion(
        query.trim(),
        documentId,
        3
      )

      setResult(response.data)
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        'Unable to generate an answer. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const selectedDocument = documents.find(
    (document) => document.document_id === documentId
  )

  return (
    <div className="mx-auto max-w-5xl space-y-8">

      {/* Heading */}
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
            <BrainCircuit size={27} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Document Analysis
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Ask questions and retrieve evidence from clinical documents.
            </p>
          </div>
        </div>
      </div>

      {/* Analysis Form */}
      <form
        onSubmit={handleAnalysis}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between gap-3">
          <label className="text-sm font-semibold text-slate-700">
            Select Clinical Document
          </label>

          <button
            type="button"
            onClick={fetchDocuments}
            disabled={loadingDocuments || loading}
            className="flex items-center gap-1.5 text-xs font-medium text-teal-600 hover:text-teal-700 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loadingDocuments ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        <div className="relative">
          <select
            value={documentId}
            onChange={(event) => {
              setDocumentId(event.target.value)
              setResult(null)
              setError('')
            }}
            disabled={loadingDocuments || documents.length === 0 || loading}
            className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">
              {loadingDocuments
                ? 'Loading documents...'
                : documents.length === 0
                  ? 'No documents available'
                  : 'Select a document'}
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

          <ChevronDown
            size={18}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>

        {selectedDocument && (
          <div className="flex items-start gap-3 rounded-lg bg-teal-50 p-3">
            <FileText size={19} className="mt-0.5 shrink-0 text-teal-600" />

            <div className="min-w-0">
              <p className="text-sm font-medium text-teal-800">
                {selectedDocument.filename}
              </p>
              <p className="mt-1 break-all text-xs text-teal-700">
                ID: {selectedDocument.document_id}
              </p>
            </div>
          </div>
        )}

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Your Question
          </label>

          <textarea
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Example: What was the patient's blood pressure?"
            rows={4}
            disabled={loading}
            className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:opacity-60"
          />
        </div>

        <button
          type="submit"
          disabled={loading || loadingDocuments || !documentId || !query.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Analyzing Document...
            </>
          ) : (
            <>
              <Search size={18} />
              Generate Answer
            </>
          )}
        </button>
      </form>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center rounded-xl border border-teal-100 bg-teal-50 p-8 text-center">
          <Loader2 size={30} className="animate-spin text-teal-600" />
          <p className="mt-4 font-semibold text-slate-800">
            Analyzing your document
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Retrieving relevant evidence and generating an answer using MedGemma.
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Empty Document State */}
      {!loadingDocuments && documents.length === 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          No uploaded documents found. Please upload a clinical PDF from the Documents page before starting an analysis.
        </div>
      )}

      {/* Answer */}
      {result && (
        <div className="space-y-5">

          <div className="rounded-xl border border-teal-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 p-5">
              <div className="rounded-lg bg-teal-50 p-2 text-teal-600">
                <Sparkles size={20} />
              </div>

              <div>
                <h2 className="font-bold text-slate-800">
                  AI Generated Answer
                </h2>
                <p className="text-xs text-slate-500">
                  Generated using MedGemma with retrieved document context
                </p>
              </div>
            </div>

            <div className="p-6">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                {result.answer}
              </p>

              <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>Document: {selectedDocument?.filename || result.document_id}</span>
                <span>•</span>
                <span>Sources retrieved: {result.total_sources}</span>
              </div>
            </div>
          </div>

          {/* Supporting Evidence */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <button
              type="button"
              onClick={() => setExpandedSources(!expandedSources)}
              className="flex w-full items-center justify-between p-5 text-left"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <FileText size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-800">
                    Supporting Evidence
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {result.total_sources} retrieved document chunks
                  </p>
                </div>
              </div>

              {expandedSources ? (
                <ChevronUp size={20} className="text-slate-400" />
              ) : (
                <ChevronDown size={20} className="text-slate-400" />
              )}
            </button>

            {expandedSources && (
              <div className="space-y-4 border-t border-slate-100 p-5">
                {result.sources?.length > 0 ? (
                  result.sources.map((source, index) => (
                    <div
                      key={source.id || index}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wide text-blue-700">
                          Source {index + 1}
                        </span>

                        <span className="text-xs text-slate-500">
                          Chunk {source.metadata?.chunk_index ?? 'N/A'}
                        </span>
                      </div>

                      <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {source.text}
                      </p>

                      {source.distance !== undefined && (
                        <p className="mt-3 text-xs text-slate-400">
                          Retrieval distance: {Number(source.distance).toFixed(4)}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                    <AlertCircle size={18} />
                    No supporting source chunks were retrieved.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-4 text-xs leading-5 text-amber-800">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            AI-generated information is for document review and auditing support.
            It should be verified against the original clinical document by a qualified professional.
          </div>
        </div>
      )}
    </div>
  )
}
