import React, { useState, useEffect, useRef } from 'react'
import {
  X, Flag, Send, CheckCircle, XCircle, Container, FileText,
  Clock, Download, AlertTriangle, Loader, ExternalLink, Square,
  Image, Archive
} from 'lucide-react'
import { submitFlag } from '../services/submission.service'
import { downloadChallengeFile, fetchFilePreview } from '../services/challenge.service'
import { startInstance, stopInstance } from '../services/docker.service'
import useNotificationStore from '../store/useNotificationStore'
import { getCategoryClass, getTypeLabel, formatDate, isChallengeActive, calcScore } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function FlagModal({ challenge, onClose, onSolved, alreadySolved }) {
  const [flag, setFlag] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null) // 'correct' | 'incorrect' | null
  const [dockerPort, setDockerPort] = useState(null)
  const [dockerLoading, setDockerLoading] = useState(false)
  const [dockerActive, setDockerActive] = useState(false)
  const [filePreview, setFilePreview] = useState(null)   // { type, data, name, size, mimeType }
  const [previewLoading, setPreviewLoading] = useState(false)
  const inputRef = useRef(null)
  const addNotification = useNotificationStore((s) => s.addNotification)

  useEffect(() => {
    // Focus flag input on open
    setTimeout(() => inputRef.current?.focus(), 100)
    // Close on Escape
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Auto-load file preview when modal opens
  useEffect(() => {
    if (!challenge.file_path) return
    let cancelled = false
    setPreviewLoading(true)
    fetchFilePreview(challenge.id)
      .then((preview) => { if (!cancelled) setFilePreview(preview) })
      .catch(() => { /* silently ignore — download button still works */ })
      .finally(() => { if (!cancelled) setPreviewLoading(false) })
    return () => { cancelled = true }
  }, [challenge.id, challenge.file_path])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!flag.trim() || submitting || alreadySolved) return
    setSubmitting(true)
    setResult(null)

    try {
      const data = await submitFlag(challenge.id, flag.trim())
      // Backend returns { message: 'Correct', score: number } or { message: 'Incorrect' }
      if (data.message === 'Correct') {
        setResult('correct')
        toast.success(`🚩 Flag accepted! +${data.score ?? challenge.points_initial} pts`)
        addNotification(`Flag correct for "${challenge.title}" (+${data.score ?? challenge.points_initial} pts)`, 'success')
        onSolved(challenge.id)
      } else {
        setResult('incorrect')
        toast.error('Wrong flag. Keep trying.')
        addNotification(`Incorrect flag submission for "${challenge.title}"`, 'error')
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Submission failed'
      toast.error(msg)
      setResult('incorrect')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDockerStart = async () => {
    setDockerLoading(true)
    try {
      const data = await startInstance(challenge.id)
      // Backend returns { port: number }
      setDockerPort(data.port)
      setDockerActive(true)
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'
      const host = new URL(apiUrl).hostname
      toast.success(`Instance started on port ${data.port}`)
      addNotification(`Docker instance for "${challenge.title}" started on port ${data.port}`, 'info')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start instance')
    } finally {
      setDockerLoading(false)
    }
  }

  const handleDockerStop = async () => {
    setDockerLoading(true)
    try {
      await stopInstance(challenge.id)
      setDockerPort(null)
      setDockerActive(false)
      toast.success('Instance stopped.')
      addNotification(`Docker instance for "${challenge.title}" stopped`, 'warning')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to stop instance')
    } finally {
      setDockerLoading(false)
    }
  }

  const active = isChallengeActive(challenge)
  const typeClass = getCategoryClass(challenge.type)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg/90 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-2xl bg-card border border-border max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-border">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span className={`badge text-xs ${typeClass} flex items-center gap-1.5`}>
                {challenge.type === 'docker' ? <Container size={10} /> : <FileText size={10} />}
                {getTypeLabel(challenge.type)}
              </span>
              {alreadySolved && (
                <span className="badge text-xs text-accent border-accent/40 flex items-center gap-1.5">
                  <CheckCircle size={10} /> SOLVED
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-white">{challenge.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-muted hover:text-white transition-colors ml-4 flex-shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">

          {/* Points */}
          <div className="flex items-center gap-6">
            <div>
              <div className="text-3xl font-bold text-accent glow-text">
                {challenge.points_initial}
                <span className="text-sm font-normal text-muted ml-1">pts initial</span>
              </div>
              {challenge.points_min !== challenge.points_initial && (
                <div className="text-xs text-muted mt-0.5">
                  Decays to min {challenge.points_min} pts · {challenge.decay} pts/solve
                </div>
              )}
            </div>
          </div>

          {/* Time window */}
          {(challenge.start_time || challenge.end_time) && (
            <div className="flex flex-wrap gap-4 text-xs">
              {challenge.start_time && (
                <div className="flex items-center gap-2 text-muted">
                  <Clock size={12} />
                  Starts: <span className="text-white">{formatDate(challenge.start_time)}</span>
                </div>
              )}
              {challenge.end_time && (
                <div className="flex items-center gap-2 text-muted">
                  <Clock size={12} />
                  Ends: <span className="text-white">{formatDate(challenge.end_time)}</span>
                </div>
              )}
            </div>
          )}

          {/* Description */}
          <div className="bg-surface border border-border p-4">
            <p className="text-sm text-white/80 leading-relaxed whitespace-pre-wrap">
              {challenge.description}
            </p>
          </div>

          {/* File preview + download */}
          {challenge.file_path && (
            <div className="border border-border bg-surface">
              {/* Preview header */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
                <span className="text-xs text-muted tracking-widest flex items-center gap-2">
                  <Download size={11} className="text-cyan" />
                  ATTACHMENT
                </span>
                <button
                  onClick={async () => {
                    try {
                      await downloadChallengeFile(challenge.id)
                      toast.success('File downloaded successfully')
                    } catch (err) {
                      toast.error(err.response?.data?.message || 'Failed to download file')
                    }
                  }}
                  className="flex items-center gap-1.5 text-xs text-cyan hover:text-cyan/80 transition-colors border border-cyan/30 hover:border-cyan/60 px-2.5 py-1"
                >
                  <Download size={11} />
                  Download
                </button>
              </div>

              {/* Preview body */}
              <div className="p-4">
                {previewLoading && (
                  <div className="flex items-center gap-2 text-muted text-xs py-2">
                    <Loader size={12} className="animate-spin" />
                    Loading preview…
                  </div>
                )}

                {!previewLoading && filePreview?.type === 'image' && (
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-center bg-black/30 rounded overflow-hidden">
                      <img
                        src={filePreview.data}
                        alt={filePreview.name}
                        className="max-h-56 max-w-full object-contain"
                      />
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Image size={11} className="text-muted" />
                      <span className="text-xs font-mono text-white/70">{filePreview.name}</span>
                      <span className="text-xs text-muted ml-auto">{(filePreview.size / 1024).toFixed(1)} KB</span>
                    </div>
                  </div>
                )}

                {!previewLoading && filePreview?.type === 'text' && (
                  <div className="flex flex-col gap-2">
                    <pre className="text-xs text-white/70 font-mono bg-black/30 p-3 rounded overflow-auto max-h-44 whitespace-pre-wrap break-all leading-relaxed">
                      {filePreview.data}
                      {filePreview.data?.length >= 600 ? '\n\n… (truncated)' : ''}
                    </pre>
                    <div className="flex items-center gap-2">
                      <FileText size={11} className="text-muted" />
                      <span className="text-xs font-mono text-white/70">{filePreview.name}</span>
                      <span className="text-xs text-muted ml-auto">{(filePreview.size / 1024).toFixed(1)} KB</span>
                    </div>
                  </div>
                )}

                {!previewLoading && filePreview?.type === 'other' && (
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 flex items-center justify-center bg-cyan/10 border border-cyan/30 rounded flex-shrink-0">
                      <Archive size={20} className="text-cyan" />
                    </div>
                    <div>
                      <div className="text-sm text-white font-mono">{filePreview.name}</div>
                      <div className="text-xs text-muted mt-0.5">
                        {filePreview.size ? `${(filePreview.size / 1024).toFixed(1)} KB` : 'Unknown size'} · {filePreview.mimeType || 'Binary / Archive'}
                      </div>
                    </div>
                  </div>
                )}

                {!previewLoading && !filePreview && (
                  <div className="flex items-center gap-2 text-muted text-xs">
                    <FileText size={12} />
                    File attached — click Download to retrieve it.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Docker controls */}
          {challenge.type === 'docker' && (
            <div className="border border-cyan/30 bg-cyan/5 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Container size={14} className="text-cyan" />
                <span className="text-cyan text-sm font-bold">Docker Challenge</span>
                <span className="text-muted text-xs">• Instance auto-expires in 30 min</span>
              </div>

              {dockerActive && dockerPort ? (
                <div className="space-y-3">
                  <div className="bg-surface border border-cyan/20 p-3 font-mono text-sm">
                    <div className="text-muted text-xs mb-1">Your instance:</div>
                    <div className="text-cyan">
                      {new URL(import.meta.env.VITE_API_URL || 'http://localhost:3000').hostname}:{dockerPort}
                    </div>
                  </div>
                  <button
                    onClick={handleDockerStop}
                    disabled={dockerLoading}
                    className="btn-danger flex items-center gap-2 text-xs"
                  >
                    {dockerLoading ? <Loader size={12} className="animate-spin" /> : <Square size={12} />}
                    Stop Instance
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleDockerStart}
                  disabled={dockerLoading || !active}
                  className="btn-primary flex items-center gap-2 text-xs"
                >
                  {dockerLoading ? <Loader size={12} className="animate-spin" /> : <Container size={12} />}
                  {dockerLoading ? 'Starting...' : 'Start Instance'}
                </button>
              )}
            </div>
          )}

          {/* Inactive warning */}
          {!active && (
            <div className="flex items-center gap-3 border border-yellow/30 bg-yellow/5 p-4 text-yellow text-sm">
              <AlertTriangle size={16} />
              This challenge is not currently active.
            </div>
          )}

          {/* Flag submission */}
          {!alreadySolved ? (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="text-xs text-muted tracking-widest mb-2 flex items-center gap-2">
                <Flag size={12} className="text-accent" />
                SUBMIT FLAG
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    ref={inputRef}
                    type="text"
                    value={flag}
                    onChange={(e) => setFlag(e.target.value)}
                    placeholder="CTF{...}"
                    disabled={submitting || !active}
                    className={`input-field pr-4 ${
                      result === 'correct' ? 'border-accent' :
                      result === 'incorrect' ? 'border-red' : ''
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={!flag.trim() || submitting || !active}
                  className="btn-primary flex items-center gap-2 flex-shrink-0"
                >
                  {submitting
                    ? <Loader size={14} className="animate-spin" />
                    : <Send size={14} />
                  }
                  {submitting ? 'Checking...' : 'Submit'}
                </button>
              </div>

              {/* Result feedback */}
              {result === 'correct' && (
                <div className="flex items-center gap-2 text-accent text-sm">
                  <CheckCircle size={16} />
                  Correct! Flag accepted.
                </div>
              )}
              {result === 'incorrect' && (
                <div className="flex items-center gap-2 text-red text-sm">
                  <XCircle size={16} />
                  Wrong flag. Try again.
                </div>
              )}
            </form>
          ) : (
            <div className="flex items-center gap-3 border border-accent/40 bg-accent/10 p-4 text-accent text-sm">
              <CheckCircle size={16} />
              You have already solved this challenge.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
