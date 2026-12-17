import React, { useState } from 'react'
import { formPost } from '../services/api'

const ACCEPTED_FILES = '.jpg,.jpeg,.png,.webp,.pdf,.mp4'

export default function MediaVerification() {
  const [uploadFile, setUploadFile] = useState(null)
  const [verifyFile, setVerifyFile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState(null)

  const submitFile = async (event, endpoint, file) => {
    event.preventDefault()
    if (!file) return
    setLoading(true)
    setErr(null)
    setResult(null)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const response = await formPost(endpoint, formData)
      setResult(response.data)
    } catch (error) {
      setErr(error.response?.data?.message || 'The file could not be processed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="grid-2">
        <div className="card">
          <h3 className="font-semibold text-lg mb-4">Upload & Register Media</h3>
          <p className="text-sm text-slate-600 mb-4">Upload a supported file to calculate its SHA-256 fingerprint and record a first-time upload. Exact duplicates are identified and logged in your history.</p>
          <form onSubmit={(event) => submitFile(event, '/api/media/upload', uploadFile)} className="space-y-4">
            <div className="input-group">
              <label>File</label>
              <input type="file" accept={ACCEPTED_FILES} required onChange={(event) => setUploadFile(event.target.files[0])} />
              {uploadFile && <p className="text-xs text-slate-500 mt-1">{uploadFile.name} ({Math.round(uploadFile.size / 1024)} KB)</p>}
            </div>
            <button className="btn w-full" type="submit" disabled={loading}>{loading ? 'Processing...' : 'Upload & Verify'}</button>
          </form>
        </div>
        <div className="card">
          <h3 className="font-semibold text-lg mb-4">Check an Existing Fingerprint</h3>
          <p className="text-sm text-slate-600 mb-4">Select a file to check if its exact fingerprint already exists. This check does not create a new media record.</p>
          <form onSubmit={(event) => submitFile(event, '/api/media/verify', verifyFile)} className="space-y-4">
            <div className="input-group">
              <label>File</label>
              <input type="file" accept={ACCEPTED_FILES} required onChange={(event) => setVerifyFile(event.target.files[0])} />
              {verifyFile && <p className="text-xs text-slate-500 mt-1">{verifyFile.name} ({Math.round(verifyFile.size / 1024)} KB)</p>}
            </div>
            <button className="btn w-full" type="submit" disabled={loading}>{loading ? 'Checking...' : 'Check fingerprint'}</button>
          </form>
        </div>
      </div>
      {err && <div className="alert alert-error mt-6">{err}</div>}
      {result && <div className="card mt-6"><h3 className="font-semibold text-lg mb-4">Verification Result</h3><p>{result.message}</p>{result.media?.sha256Hash && <p className="hash-value">SHA-256: {result.media.sha256Hash}</p>}</div>}
    </div>
  )
}
