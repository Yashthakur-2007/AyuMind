
import { useEffect, useRef, useState } from 'react'
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  CloudUpload,
  Trash2,
  RefreshCw,
  FolderOpen,
} from 'lucide-react'
import {
  uploadDocument,
  getDocuments,
  deleteDocument,
} from '../services/api'

export default function Documents() {
  const fileInputRef = useRef(null)

  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const [documents, setDocuments] = useState([])
  const [loadingDocuments, setLoadingDocuments] = useState(true)
  const [listError, setListError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const MAX_FILE_SIZE = 10 * 1024 * 1024

  const fetchDocuments = async () => {
    setLoadingDocuments(true)
    setListError('')

    try {
      const response = await getDocuments()
      setDocuments(response.data.documents || [])
    } catch (err) {
      setListError(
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

  const validateFile = (selectedFile) => {
    if (!selectedFile) return false

    const isPDF =
      selectedFile.type === 'application/pdf' ||
      selectedFile.name.toLowerCase().endsWith('.pdf')

    if (!isPDF) {
      setError('Only PDF files are allowed.')
      return false
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('File size must not exceed 10 MB.')
      return false
    }

    setError('')
    setResult(null)
    setProgress(0)
    setFile(selectedFile)
    return true
  }

  const handleFileChange = (event) => {
    validateFile(event.target.files?.[0])
    event.target.value = ''
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    validateFile(event.dataTransfer.files?.[0])
  }

  const handleUpload = async () => {
    if (!file || uploading || processing) return

    setError('')
    setResult(null)
    setProgress(0)
    setUploading(true)

    try {
      const response = await uploadDocument(file, setProgress)

      setResult({
        documentId: response.data.document_id,
        filename: response.data.filename,
        totalChunks: response.data.total_chunks,
        stored: response.data.stored_in_vector_db,
      })

      setFile(null)
      await fetchDocuments()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        'Document upload failed. Please try again.'
      )
    } finally {
      setUploading(false)
      setProcessing(false)
    }
  }

  const handleDelete = async (document) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${document.filename}"? This will also delete its stored embeddings.`
    )

    if (!confirmed) return

    setDeletingId(document.document_id)
    setListError('')

    try {
      await deleteDocument(document.document_id)
      setDocuments((current) =>
        current.filter(
          (item) => item.document_id !== document.document_id
        )
      )
    } catch (err) {
      setListError(
        err.response?.data?.detail ||
        'Unable to delete this document.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  const removeFile = () => {
    setFile(null)
    setError('')
    setProgress(0)
    setResult(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const formatFileSize = (bytes) => {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Document Management
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Upload, manage and delete clinical PDF documents.
        </p>
      </div>

      {/* Upload Area */}
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-2xl border-2 border-dashed p-10 text-center transition ${
          dragging
            ? 'border-teal-500 bg-teal-50'
            : 'border-slate-300 bg-white hover:border-teal-400'
        }`}
      >
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
          <CloudUpload size={34} />
        </div>

        <h2 className="text-lg font-bold text-slate-800">
          Drag and drop your PDF here
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          or select a file from your computer
        </p>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || processing}
          className="mt-6 rounded-lg bg-teal-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-50"
        >
          Browse Files
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />

        <p className="mt-5 text-xs text-slate-400">
          Supported format: PDF | Maximum file size: 10 MB
        </p>
      </div>

      {/* Selected File */}
      {file && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="rounded-lg bg-red-50 p-3 text-red-600">
                <FileText size={24} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {file.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatFileSize(file.size)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={removeFile}
              disabled={uploading || processing}
              aria-label="Remove selected file"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-500"
            >
              <X size={20} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading || processing}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploading || processing ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Uploading and processing...
              </>
            ) : (
              <>
                <Upload size={18} />
                Upload and Process Document
              </>
            )}
          </button>
        </div>
      )}

      {/* Upload Progress */}
      {uploading && (
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
          <div className="mb-3 flex justify-between text-sm">
            <span className="font-semibold text-blue-800">
              Uploading PDF
            </span>
            <span className="font-semibold text-blue-700">
              {progress}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-blue-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Upload Success */}
      {result && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={25} className="text-teal-600" />
            <h3 className="font-bold text-teal-800">
              Document processed successfully!
            </h3>
          </div>

          <div className="mt-5 space-y-3 text-sm text-teal-900">
            <p><strong>Filename:</strong> {result.filename}</p>
            <p><strong>Document ID:</strong> {result.documentId}</p>
            <p><strong>Total chunks:</strong> {result.totalChunks}</p>
            <p>
              <strong>Stored in vector database:</strong>{' '}
              {result.stored ? 'Yes' : 'No'}
            </p>
          </div>
        </div>
      )}

      {/* Document Library */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-teal-50 p-2 text-teal-600">
              <FolderOpen size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Uploaded Documents
              </h2>
              <p className="text-xs text-slate-500">
                {documents.length} document(s) available
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchDocuments}
            disabled={loadingDocuments}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loadingDocuments ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        <div className="p-5">
          {listError && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} />
              {listError}
            </div>
          )}

          {loadingDocuments ? (
            <div className="flex items-center justify-center gap-3 py-10 text-sm text-slate-500">
              <Loader2 size={20} className="animate-spin" />
              Loading documents...
            </div>
          ) : documents.length === 0 ? (
            <div className="py-10 text-center">
              <FileText
                size={36}
                className="mx-auto text-slate-300"
              />
              <p className="mt-3 font-medium text-slate-600">
                No documents uploaded yet
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Upload a PDF to see it listed here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((document) => (
                <div
                  key={document.document_id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-teal-200"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-lg bg-red-50 p-3 text-red-600">
                      <FileText size={22} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {document.filename}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {formatFileSize(document.file_size)}
                      </p>

                      <p className="mt-1 break-all text-xs text-slate-400">
                        ID: {document.document_id}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(document)}
                    disabled={deletingId === document.document_id}
                    aria-label={`Delete ${document.filename}`}
                    className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === document.document_id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
