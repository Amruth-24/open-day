import React from 'react'
import { Lock, CheckCircle, Clock, Container, FileText, ChevronRight } from 'lucide-react'
import { getCategoryClass, getTypeLabel, formatDate, isChallengeActive, truncate } from '../utils/helpers'

export default function ChallengeCard({ challenge, solved, onClick }) {
  const active = isChallengeActive(challenge)
  const typeClass = getCategoryClass(challenge.type)

  return (
    <button
      onClick={() => onClick(challenge)}
      disabled={!active}
      className={`w-full text-left card group relative overflow-hidden transition-all duration-300 
        ${solved ? 'border-accent/40 bg-accent/5' : ''}
        ${!active ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-accent/50'}
      `}
    >
      {/* Solved overlay shimmer */}
      {solved && (
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent pointer-events-none" />
      )}

      {/* Top row: type badge + status */}
      <div className="flex items-center justify-between mb-3">
        <span className={`badge text-xs ${typeClass} flex items-center gap-1.5`}>
          {challenge.type === 'docker' ? <Container size={10} /> : <FileText size={10} />}
          {getTypeLabel(challenge.type)}
        </span>
        <div className="flex items-center gap-2">
          {solved && (
            <span className="flex items-center gap-1 text-accent text-xs">
              <CheckCircle size={12} />
              SOLVED
            </span>
          )}
          {!active && (
            <span className="flex items-center gap-1 text-muted text-xs">
              <Lock size={12} />
              LOCKED
            </span>
          )}
        </div>
      </div>

      {/* Title */}
      <h3 className={`text-base font-bold mb-2 transition-colors duration-200 ${
        solved ? 'text-accent' : 'text-white group-hover:text-accent'
      }`}>
        {challenge.title}
      </h3>

      {/* Description */}
      <p className="text-muted text-xs leading-relaxed mb-4">
        {truncate(challenge.description, 100)}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-accent font-bold text-lg leading-none">
            {challenge.points_initial}
            <span className="text-muted text-xs font-normal ml-1">pts</span>
          </span>
          {challenge.points_min !== challenge.points_initial && (
            <span className="text-muted text-xs">min: {challenge.points_min}</span>
          )}
        </div>

        {/* Time window */}
        {(challenge.start_time || challenge.end_time) && (
          <div className="text-xs text-muted flex items-center gap-1">
            <Clock size={10} />
            {challenge.end_time ? formatDate(challenge.end_time) : 'No end'}
          </div>
        )}

        <ChevronRight
          size={14}
          className={`text-muted transition-all duration-200 ${
            active ? 'group-hover:text-accent group-hover:translate-x-1' : ''
          }`}
        />
      </div>

      {/* Bottom accent line */}
      <div className={`absolute bottom-0 left-0 h-px transition-all duration-300 ${
        solved ? 'w-full bg-accent/40' : 'w-0 bg-accent group-hover:w-full'
      }`} />
    </button>
  )
}
