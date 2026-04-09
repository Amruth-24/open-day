import React from 'react'
import { Link } from 'react-router-dom'
import { Terminal, ArrowLeft } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4">
      <Terminal size={48} className="text-muted/30" />
      <div className="text-center">
        <div className="text-8xl font-bold text-border mb-2">404</div>
        <p className="text-muted text-sm tracking-widest">ROUTE NOT FOUND</p>
        <div className="text-xs text-muted/50 mt-4 space-y-1">
          <p className="terminal-line">Scanning directories...</p>
          <p className="terminal-line">No matching path found.</p>
        </div>
      </div>
      <Link to="/" className="btn-primary flex items-center gap-2 mt-4">
        <ArrowLeft size={14} />
        Return to base
      </Link>
    </div>
  )
}
