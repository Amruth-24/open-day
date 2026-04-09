import React, { useState, useEffect, useMemo } from 'react'
import { Search, RefreshCw, Filter, Flag, AlertCircle } from 'lucide-react'
import { getChallenges } from '../services/challenge.service'
import { getSolvedChallenges } from '../services/submission.service'
import ChallengeCard from '../components/ChallengeCard'
import FlagModal from '../components/FlagModal'
import LoadingSpinner from '../components/LoadingSpinner'
import useAuthStore from '../store/useAuthStore'
import toast from 'react-hot-toast'

export default function ChallengesPage() {
  const user = useAuthStore((s) => s.user)
  const userId = user?.id

  const [challenges, setChallenges] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [solved, setSolved] = useState(new Set())
  const [solvedLoading, setSolvedLoading] = useState(true)

  // Fetch solved challenges from backend on mount and when user changes
  useEffect(() => {
    if (!userId) {
      setSolved(new Set())
      setSolvedLoading(false)
      return
    }

    const fetchSolved = async () => {
      setSolvedLoading(true)
      try {
        const solvedIds = await getSolvedChallenges()
        setSolved(new Set(solvedIds))
      } catch (err) {
        console.error('Failed to fetch solved challenges:', err)
        setSolved(new Set())
      } finally {
        setSolvedLoading(false)
      }
    }

    fetchSolved()
  }, [userId])

  const fetchChallenges = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await getChallenges()
      setChallenges(Array.isArray(data) ? data : [])
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load challenges'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchChallenges() }, [])

  const handleSolved = (challengeId) => {
    setSolved((prev) => {
      const next = new Set(prev)
      next.add(challengeId)
      return next
    })
  }

  const types = useMemo(() => {
    const t = new Set(challenges.map((c) => c.type).filter(Boolean))
    return ['all', ...t]
  }, [challenges])

  const filtered = useMemo(() => {
    return challenges.filter((c) => {
      const matchSearch =
        !search ||
        c.title?.toLowerCase().includes(search.toLowerCase()) ||
        c.description?.toLowerCase().includes(search.toLowerCase())
      const matchType = typeFilter === 'all' || c.type === typeFilter
      return matchSearch && matchType
    })
  }, [challenges, search, typeFilter])

  const totalSolved = challenges.filter((c) => solved.has(c.id)).length

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Flag size={22} className="text-accent" />
            Challenges
          </h1>
          {!loading && (
            <p className="text-muted text-sm mt-1">
              <span className="text-accent">{totalSolved}</span>
              <span className="text-muted/60"> / </span>
              <span className="text-white">{challenges.length}</span>
              <span className="text-muted ml-1">solved</span>
            </p>
          )}
        </div>
        <button
          onClick={fetchChallenges}
          disabled={loading}
          className="btn-ghost flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Progress bar */}
      {challenges.length > 0 && (
        <div className="mb-8">
          <div className="h-px bg-border overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-1000 ease-out"
              style={{ width: `${(totalSolved / challenges.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search challenges..."
            className="input-field pl-9"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={14} className="text-muted" />
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`text-xs px-3 py-1.5 border transition-all duration-200 ${
                typeFilter === t
                  ? 'border-accent text-accent bg-accent/10'
                  : 'border-border text-muted hover:border-white/30 hover:text-white'
              }`}
            >
              {t === 'all' ? 'ALL' : t.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {loading && <LoadingSpinner text="Fetching challenges..." />}

      {error && !loading && (
        <div className="flex items-center gap-3 border border-red/40 bg-red/5 p-6 text-red">
          <AlertCircle size={18} />
          <div>
            <p className="font-bold text-sm">Failed to load challenges</p>
            <p className="text-xs mt-1 text-red/70">{error}</p>
          </div>
          <button onClick={fetchChallenges} className="ml-auto btn-danger text-xs">Retry</button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="text-center py-16">
          <Flag size={40} className="text-muted/30 mx-auto mb-4" />
          <p className="text-muted text-sm">
            {challenges.length === 0 ? 'No challenges available yet.' : 'No challenges match your filters.'}
          </p>
          {search && (
            <button onClick={() => setSearch('')} className="text-accent text-xs mt-2 hover:underline">
              Clear search
            </button>
          )}
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((c, i) => (
            <div key={c.id} className="animate-slideUp" style={{ animationDelay: `${i * 30}ms` }}>
              <ChallengeCard
                challenge={c}
                solved={solved.has(c.id)}
                onClick={setSelected}
              />
            </div>
          ))}
        </div>
      )}

      {selected && (
        <FlagModal
          challenge={selected}
          onClose={() => setSelected(null)}
          onSolved={(id) => { handleSolved(id); setSelected(null) }}
          alreadySolved={solved.has(selected.id)}
        />
      )}
    </div>
  )
}