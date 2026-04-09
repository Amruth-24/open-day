import React, { useState, useEffect } from 'react'
import {
  Shield, Plus, Trash2, Upload, RefreshCw, AlertCircle,
  Loader, Users, Flag, ChevronDown, ChevronUp, X, Check, Container, FileText
} from 'lucide-react'
import {
  getChallenges, createChallenge, deleteChallenge, uploadChallengeFile
} from '../services/challenge.service'
import { getUsers, deleteUser } from '../services/auth.service'
import toast from 'react-hot-toast'
import { formatDate } from '../utils/helpers'

// ⚠️ MUST be defined outside AdminPage — if defined inside, every setForm()
// re-render creates a new component type → React unmounts the input → focus lost.
function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs text-muted tracking-widest mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const EMPTY_FORM = {
  title: '',
  description: '',
  type: 'static',
  flag: '',
  points_initial: 500,
  points_min: 100,
  decay: 50,
  docker_image: '',
  docker_port_internal: '',
  start_time: '',
  end_time: '',
}

export default function AdminPage() {
  const [tab, setTab] = useState('challenges') // 'challenges' | 'users' | 'create'
  const [challenges, setChallenges] = useState([])
  const [users, setUsers] = useState([])
  const [loadingChallenges, setLoadingChallenges] = useState(false)
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [creating, setCreating] = useState(false)
  const [uploadChallengeId, setUploadChallengeId] = useState('')
  const [uploadFile, setUploadFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null) // id being confirmed

  const fetchChallenges = async () => {
    setLoadingChallenges(true)
    try {
      const data = await getChallenges()
      setChallenges(Array.isArray(data) ? data : [])
    } catch (err) {
      toast.error('Failed to load challenges')
    } finally {
      setLoadingChallenges(false)
    }
  }

  const fetchUsers = async () => {
    setLoadingUsers(true)
    try {
      const data = await getUsers()
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      toast.error('Failed to load users')
    } finally {
      setLoadingUsers(false)
    }
  }

  useEffect(() => {
    fetchChallenges()
    fetchUsers()
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setCreating(true)
    try {
      // Build payload - backend: POST /challenges
      // Body: { title, description, type, flag, points_initial, points_min, decay,
      //         docker_image, docker_port_internal, start_time, end_time }
      const payload = {
        ...form,
        points_initial: Number(form.points_initial),
        points_min: Number(form.points_min),
        decay: Number(form.decay),
        docker_port_internal: form.docker_port_internal ? Number(form.docker_port_internal) : null,
        start_time: form.start_time || null,
        end_time: form.end_time || null,
        docker_image: form.type === 'docker' ? form.docker_image : null,
      }
      await createChallenge(payload)
      toast.success('Challenge created!')
      setForm(EMPTY_FORM)
      setTab('challenges')
      fetchChallenges()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create challenge')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteChallenge(id)
      toast.success('Challenge deleted.')
      setChallenges((prev) => prev.filter((c) => c.id !== id))
      setDeleteConfirm(null)
    } catch (err) {
      toast.error('Failed to delete challenge')
    }
  }

  const handleDeleteUser = async (id) => {
    try {
      await deleteUser(id)
      toast.success('User deleted.')
      setUsers((prev) => prev.filter((u) => u.id !== id))
      setDeleteConfirm(null)
    } catch (err) {
      toast.error('Failed to delete user')
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!uploadFile || !uploadChallengeId) return
    setUploading(true)
    try {
      // POST /challenges/upload — multipart: { file, challengeId }
      await uploadChallengeFile(uploadChallengeId, uploadFile)
      toast.success('File uploaded!')
      setUploadFile(null)
      setUploadChallengeId('')
      fetchChallenges()
    } catch (err) {
      toast.error('Failed to upload file')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Shield size={22} className="text-yellow" />
        <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
        <span className="text-xs border border-yellow/40 text-yellow px-2 py-0.5">RESTRICTED</span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border mb-8 gap-0">
        {[
          { id: 'challenges', icon: Flag, label: `Challenges (${challenges.length})` },
          { id: 'create', icon: Plus, label: 'Create Challenge' },
          { id: 'users', icon: Users, label: `Users (${users.length})` },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-5 py-3 text-sm border-b-2 transition-all ${
              tab === id
                ? 'border-yellow text-yellow'
                : 'border-transparent text-muted hover:text-white'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* === CHALLENGES TAB === */}
      {tab === 'challenges' && (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={fetchChallenges}
              disabled={loadingChallenges}
              className="btn-ghost flex items-center gap-2 text-xs"
            >
              <RefreshCw size={12} className={loadingChallenges ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {/* Upload file section */}
          <div className="bg-card border border-border p-5 mb-6">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Upload size={14} className="text-cyan" /> Upload Challenge File
            </h3>
            <form onSubmit={handleUpload} className="flex flex-wrap gap-3 items-end">
              <div className="flex-1 min-w-40">
                <label className="block text-xs text-muted mb-1.5">Challenge ID</label>
                <select
                  value={uploadChallengeId}
                  onChange={(e) => setUploadChallengeId(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select challenge...</option>
                  {challenges.map((c) => (
                    <option key={c.id} value={c.id}>{c.id} — {c.title}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1 min-w-40">
                <label className="block text-xs text-muted mb-1.5">File</label>
                <input
                  type="file"
                  onChange={(e) => setUploadFile(e.target.files[0])}
                  className="input-field text-xs py-2"
                />
              </div>
              <button
                type="submit"
                disabled={uploading || !uploadFile || !uploadChallengeId}
                className="btn-primary flex items-center gap-2 text-xs"
              >
                {uploading ? <Loader size={12} className="animate-spin" /> : <Upload size={12} />}
                Upload
              </button>
            </form>
          </div>

          {loadingChallenges ? (
            <div className="text-center py-8 text-muted text-sm">Loading...</div>
          ) : (
            <div className="bg-card border border-border overflow-hidden">
              <div className="grid grid-cols-12 text-xs text-muted tracking-widest border-b border-border px-5 py-3">
                <div className="col-span-1">ID</div>
                <div className="col-span-4">TITLE</div>
                <div className="col-span-2">TYPE</div>
                <div className="col-span-2">POINTS</div>
                <div className="col-span-2">CREATED</div>
                <div className="col-span-1 text-right">DEL</div>
              </div>
              {challenges.length === 0 && (
                <div className="text-center py-8 text-muted text-sm">No challenges yet.</div>
              )}
              {challenges.map((c) => (
                <div
                  key={c.id}
                  className="grid grid-cols-12 items-center px-5 py-3 border-b border-border last:border-0 hover:bg-surface/50 text-sm"
                >
                  <div className="col-span-1 text-muted">{c.id}</div>
                  <div className="col-span-4 text-white truncate">{c.title}</div>
                  <div className="col-span-2">
                    <span className={`text-xs border px-2 py-0.5 flex items-center gap-1 w-fit ${
                      c.type === 'docker' ? 'text-cyan border-cyan/30' : 'text-accent border-accent/30'
                    }`}>
                      {c.type === 'docker' ? <Container size={9} /> : <FileText size={9} />}
                      {c.type}
                    </span>
                  </div>
                  <div className="col-span-2 text-accent">{c.points_initial}</div>
                  <div className="col-span-2 text-muted text-xs">{formatDate(c.created_at)}</div>
                  <div className="col-span-1 text-right">
                    {deleteConfirm === `c-${c.id}` ? (
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleDelete(c.id)} className="text-red hover:text-red/80">
                          <Check size={14} />
                        </button>
                        <button onClick={() => setDeleteConfirm(null)} className="text-muted hover:text-white">
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(`c-${c.id}`)}
                        className="text-muted hover:text-red transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* === CREATE CHALLENGE TAB === */}
      {tab === 'create' && (
        <form onSubmit={handleCreate} className="max-w-2xl space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Field label="TITLE *">
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                placeholder="Challenge name"
                className="input-field"
              />
            </Field>
            <Field label="TYPE *">
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field"
              >
                <option value="static">static</option>
                <option value="docker">docker</option>
              </select>
            </Field>
          </div>

          <Field label="DESCRIPTION *">
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
              rows={4}
              placeholder="Challenge description..."
              className="input-field resize-none"
            />
          </Field>

          <Field label="FLAG *">
            <input
              type="text"
              value={form.flag}
              onChange={(e) => setForm({ ...form, flag: e.target.value })}
              required
              placeholder="CTF{...}"
              className="input-field"
            />
          </Field>

          <div className="grid grid-cols-3 gap-4">
            <Field label="INITIAL POINTS">
              <input type="number" value={form.points_initial}
                onChange={(e) => setForm({ ...form, points_initial: e.target.value })}
                min={0} className="input-field" />
            </Field>
            <Field label="MIN POINTS">
              <input type="number" value={form.points_min}
                onChange={(e) => setForm({ ...form, points_min: e.target.value })}
                min={0} className="input-field" />
            </Field>
            <Field label="DECAY">
              <input type="number" value={form.decay}
                onChange={(e) => setForm({ ...form, decay: e.target.value })}
                min={0} className="input-field" />
            </Field>
          </div>

          {/* Docker fields */}
          {form.type === 'docker' && (
            <div className="border border-cyan/30 bg-cyan/5 p-4 space-y-4">
              <p className="text-cyan text-xs font-bold flex items-center gap-2">
                <Container size={12} /> Docker Configuration
              </p>
              <div className="grid grid-cols-2 gap-4">
                <Field label="DOCKER IMAGE">
                  <input
                    type="text"
                    value={form.docker_image}
                    onChange={(e) => setForm({ ...form, docker_image: e.target.value })}
                    placeholder="nginx:latest"
                    className="input-field"
                  />
                </Field>
                <Field label="INTERNAL PORT">
                  <input
                    type="number"
                    value={form.docker_port_internal}
                    onChange={(e) => setForm({ ...form, docker_port_internal: e.target.value })}
                    placeholder="80"
                    className="input-field"
                  />
                </Field>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="START TIME (optional)">
              <input
                type="datetime-local"
                value={form.start_time}
                onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                className="input-field"
              />
            </Field>
            <Field label="END TIME (optional)">
              <input
                type="datetime-local"
                value={form.end_time}
                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                className="input-field"
              />
            </Field>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={creating}
              className="btn-primary flex items-center gap-2"
            >
              {creating ? <Loader size={14} className="animate-spin" /> : <Plus size={14} />}
              {creating ? 'Creating...' : 'Create Challenge'}
            </button>
            <button type="button" onClick={() => setForm(EMPTY_FORM)} className="btn-ghost">
              Reset
            </button>
          </div>
        </form>
      )}

      {/* === USERS TAB === */}
      {tab === 'users' && (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={fetchUsers}
              disabled={loadingUsers}
              className="btn-ghost flex items-center gap-2 text-xs"
            >
              <RefreshCw size={12} className={loadingUsers ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {loadingUsers ? (
            <div className="text-center py-8 text-muted text-sm">Loading...</div>
          ) : (
            <div className="bg-card border border-border overflow-hidden">
              <div className="grid grid-cols-12 text-xs text-muted tracking-widest border-b border-border px-5 py-3">
                <div className="col-span-1">ID</div>
                <div className="col-span-6">EMAIL</div>
                <div className="col-span-3">ROLE</div>
                <div className="col-span-2 text-right">DEL</div>
              </div>
              {users.length === 0 && (
                <div className="text-center py-8 text-muted text-sm">No users found.</div>
              )}
              {users.map((u) => (
                <div
                  key={u.id}
                  className="grid grid-cols-12 items-center px-5 py-3 border-b border-border last:border-0 hover:bg-surface/50 text-sm"
                >
                  <div className="col-span-1 text-muted">{u.id}</div>
                  <div className="col-span-6 text-white">{u.email}</div>
                  <div className="col-span-3">
                    <span className={`text-xs border px-2 py-0.5 ${
                      u.role === 'admin' ? 'text-yellow border-yellow/30' : 'text-muted border-border'
                    }`}>
                      {u.role}
                    </span>
                  </div>
                  <div className="col-span-2 text-right">
                    {deleteConfirm === `u-${u.id}` ? (
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleDeleteUser(u.id)} className="text-red hover:text-red/80">
                          <Check size={14} />
                        </button>
                        <button onClick={() => setDeleteConfirm(null)} className="text-muted hover:text-white">
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(`u-${u.id}`)}
                        className="text-muted hover:text-red transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}