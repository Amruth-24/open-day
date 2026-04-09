import React, { useState, useEffect, useMemo } from 'react'
import { Trophy, RefreshCw, Crown, Medal, Star, AlertCircle } from 'lucide-react'
import { getLeaderboard, getPlayers } from '../services/leaderboard.service'
import LoadingSpinner from '../components/LoadingSpinner'
import useAuthStore from '../store/useAuthStore'
import toast from 'react-hot-toast'

const REFRESH_INTERVAL_MS = 30_000 // auto-refresh every 30 seconds

export default function LeaderboardPage() {
  const user = useAuthStore((s) => s.user)
  const [leaderboard, setLeaderboard] = useState([])
  const [players, setPlayers]         = useState([])   // [{ id, email }]
  const [loading, setLoading]         = useState(true)
  const [error, setError]             = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true)
    setError('')
    try {
      // Parallel requests: leaderboard scores + player email map
      const [boardData, playerData] = await Promise.all([
        getLeaderboard(),   // GET /submit/leaderboard
        getPlayers(),       // GET /auth/players
      ])
      setLeaderboard(Array.isArray(boardData) ? boardData : [])
      setPlayers(Array.isArray(playerData) ? playerData : [])
      setLastUpdated(new Date())
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load leaderboard'
      setError(msg)
      if (!silent) toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => fetchData(true), REFRESH_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [])

  // Build email lookup map from player list
  const emailMap = useMemo(() => {
    const m = {}
    players.forEach((p) => { m[p.id] = p.email })
    return m
  }, [players])

  // Merge leaderboard entries with emails
  const enriched = useMemo(() => {
    return leaderboard.map((entry) => ({
      ...entry,
      email: emailMap[entry.user_id] || `user_${entry.user_id}`,
      handle: (emailMap[entry.user_id] || `user_${entry.user_id}`).split('@')[0],
      isCurrentUser: entry.user_id === user?.id,
    }))
  }, [leaderboard, emailMap, user])

  const rankIcon = (rank) => {
    if (rank === 1) return <Crown size={16} className="text-yellow" />
    if (rank === 2) return <Medal size={16} className="text-white/60" />
    if (rank === 3) return <Medal size={16} className="text-yellow/60" />
    return <span className="text-muted text-sm w-4 text-center inline-block">{rank}</span>
  }

  const currentUserEntry = enriched.find((e) => e.isCurrentUser)
  const topScore = enriched[0]?.score || 0

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fadeIn">

      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Trophy size={22} className="text-yellow" />
            Leaderboard
          </h1>
          {lastUpdated && (
            <p className="text-muted text-xs mt-1">
              Updated {lastUpdated.toLocaleTimeString()} · auto-refreshes every 30s
            </p>
          )}
        </div>
        <button
          onClick={() => fetchData()}
          disabled={loading}
          className="btn-ghost flex items-center gap-2 text-xs"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Current user highlight card */}
      {currentUserEntry && !loading && (
        <div className="border border-accent/40 bg-accent/5 p-5 mb-8 flex items-center justify-between">
          <div>
            <div className="text-xs text-muted mb-1 tracking-widest">YOUR RANKING</div>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-accent">#{currentUserEntry.rank}</span>
              <div className="text-sm text-muted">
                <span className="text-white">{currentUserEntry.handle}</span>
                <span className="text-muted/50 ml-2">{currentUserEntry.email}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-accent">{currentUserEntry.score.toLocaleString()}</div>
            <div className="text-xs text-muted">{currentUserEntry.solved} solved</div>
          </div>
        </div>
      )}

      {loading && <LoadingSpinner text="Calculating rankings..." />}

      {error && !loading && (
        <div className="flex items-center gap-3 border border-red/40 bg-red/5 p-6 text-red">
          <AlertCircle size={18} />
          <div>
            <p className="font-bold text-sm">Failed to load leaderboard</p>
            <p className="text-xs mt-1 opacity-70">{error}</p>
          </div>
          <button onClick={fetchData} className="ml-auto btn-danger text-xs">Retry</button>
        </div>
      )}

      {!loading && !error && enriched.length === 0 && (
        <div className="text-center py-16">
          <Trophy size={40} className="text-muted/20 mx-auto mb-4" />
          <p className="text-muted text-sm">No solves recorded yet. Be the first!</p>
        </div>
      )}

      {!loading && !error && enriched.length > 0 && (
        <div className="bg-card border border-border overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-12 text-xs text-muted tracking-widest border-b border-border px-6 py-3">
            <div className="col-span-1">#</div>
            <div className="col-span-5">PLAYER</div>
            <div className="col-span-2 text-center">SOLVED</div>
            <div className="col-span-2 text-center">PROGRESS</div>
            <div className="col-span-2 text-right">SCORE</div>
          </div>

          {enriched.map((entry, idx) => {
            const progressPct = topScore > 0 ? Math.round((entry.score / topScore) * 100) : 0
            return (
              <div
                key={entry.user_id}
                className={`grid grid-cols-12 items-center px-6 py-4 border-b border-border last:border-0 transition-all duration-200 ${
                  entry.isCurrentUser
                    ? 'bg-accent/5 border-l-2 border-l-accent'
                    : idx < 3
                    ? 'bg-yellow/[0.02]'
                    : 'hover:bg-surface/50'
                }`}
              >
                {/* Rank */}
                <div className="col-span-1 flex items-center justify-start">
                  {rankIcon(entry.rank)}
                </div>

                {/* Player */}
                <div className="col-span-5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-sm font-bold truncate ${
                      entry.isCurrentUser ? 'text-accent' : idx === 0 ? 'text-yellow' : 'text-white'
                    }`}>
                      {entry.handle}
                    </span>
                    {entry.isCurrentUser && (
                      <span className="text-xs text-accent/70 border border-accent/30 px-1.5 py-0.5 flex-shrink-0">
                        YOU
                      </span>
                    )}
                    {idx === 0 && (
                      <Star size={12} className="text-yellow flex-shrink-0" />
                    )}
                  </div>
                  <div className="text-xs text-muted/50 truncate">{entry.email}</div>
                </div>

                {/* Solved count */}
                <div className="col-span-2 text-center">
                  <span className={`text-sm font-bold ${entry.isCurrentUser ? 'text-cyan' : 'text-white/70'}`}>
                    {entry.solved}
                  </span>
                </div>

                {/* Score bar */}
                <div className="col-span-2 flex items-center justify-center">
                  <div className="w-full max-w-16 h-1 bg-border overflow-hidden rounded-full">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        entry.isCurrentUser ? 'bg-accent' : idx === 0 ? 'bg-yellow' : 'bg-white/30'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Score */}
                <div className="col-span-2 text-right">
                  <span className={`text-lg font-bold ${
                    idx === 0 ? 'text-yellow glow-text' :
                    idx === 1 ? 'text-white/70' :
                    idx === 2 ? 'text-yellow/50' :
                    entry.isCurrentUser ? 'text-accent' : 'text-white'
                  }`}>
                    {entry.score.toLocaleString()}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}