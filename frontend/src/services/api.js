
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  timeout: 120000,
})

export const uploadDocument = (file, onUploadProgress) => {
  const formData = new FormData()
  formData.append('file', file)

  return api.post('/upload', formData, {
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total) {
        const percentage = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        )

        onUploadProgress?.(percentage)
      }
    },
  })
}

export default api


export const askQuestion = (query, documentId, nResults = 3) => {
  return api.post('/answer', {
    query,
    document_id: documentId,
    n_results: nResults,
  })
}

export const getDocuments = () => {
  return api.get('/documents')
}

export const deleteDocument = (documentId) => {
  return api.delete(`/documents/${encodeURIComponent(documentId)}`)
}

