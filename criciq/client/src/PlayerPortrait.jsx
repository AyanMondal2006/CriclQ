import { useEffect, useId, useRef, useState } from 'react'
import { Camera, Trash2, X } from 'lucide-react'
import { api, cache, initials, message, useMe } from './api'

const colors = [
  '#59b8ff',
  '#fc8c79',
  '#ffcb56',
  '#b29aff',
  '#40deb1',
  '#ff90bd',
]
export function kitColor(player) {
  const team = player.teams[0] || player.name
  const index = [
    'Mumbai Waves',
    'Bengaluru Royals',
    'Chennai Kings',
    'Delhi Capitals XI',
  ].indexOf(team)
  return {
    '--kit':
      colors[
        index >= 0
          ? index
          : [...team].reduce(
              (h, c) => (h * 31 + c.charCodeAt(0)) % colors.length,
              0,
            )
      ],
  }
}

function Jersey({ name }) {
  const id = useId()
  return (
    <svg className="kit-shirt" aria-hidden="true" viewBox="0 0 144 142">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".45" y2="1">
          <stop stopColor="currentColor" />
          <stop offset=".54" stopColor="currentColor" stopOpacity=".78" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".33" />
        </linearGradient>
      </defs>
      <path fill="#0d2135" d="M53 10Q72 6 91 10L98 38H46Z" />
      <path
        fill={'url(#' + id + ')'}
        stroke="currentColor"
        d="M53 10L24 21Q18 23 16 30L4 60 28 71 35 58 33 129Q72 137 111 129L109 58 116 71 140 60 128 30Q126 23 120 21L91 10Q87 21 72 29Q57 21 53 10Z"
      />
      <path
        fill="#071a2a"
        opacity=".42"
        d="M35 58L42 40 44 128 33 129ZM109 58L102 40 100 128 111 129ZM34 96L72 113 110 96 111 104 72 121 34 104Z"
      />
      <path
        fill="none"
        stroke="#f7fcff"
        strokeWidth="2.6"
        opacity=".8"
        d="M6 55L30 66M114 66L138 55M22 27L44 19M122 27L100 19M50 11Q54 24 72 33Q90 24 94 11"
      />
      <path
        fill="none"
        stroke="#092036"
        strokeWidth="4"
        d="M9 50L32 60M112 60L135 50M53 10Q57 21 72 29Q87 21 91 10"
      />
      <text
        x="72"
        y="81"
        fill="white"
        textAnchor="middle"
        fontSize="30"
        fontWeight="700"
        letterSpacing="-1"
      >
        {initials(name)}
      </text>
    </svg>
  )
}

export function Portrait({ player }) {
  const src = player.personalPhoto || player.sharedPhoto
  const [failed, setFailed] = useState('')
  return src && failed !== src ? (
    <img
      className="kit-photo"
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(src)}
    />
  ) : (
    <Jersey name={player.name} />
  )
}

export function PhotoEditor({ player, close }) {
  const me = useMe()
  const dialog = useRef(null)
  const [scope, setScope] = useState('personal')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const current = scope === 'shared' ? player.sharedPhoto : player.personalPhoto
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])
  function choose(e) {
    const next = e.target.files[0]
    if (!next) return
    setPreview('')
    setFile(null)
    setError('')
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(next.type) ||
      next.size > 5242880
    ) {
      setError('Choose a JPG, PNG or WebP up to 5 MB.')
      return
    }
    setFile(next)
  }
  useEffect(() => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result)
    reader.onerror = () => setError('Could not read this file.')
    reader.readAsDataURL(file)
    return () => reader.abort()
  }, [file])
  async function submit(remove) {
    setBusy(true)
    setError('')
    try {
      await api(
        '/players/' + encodeURIComponent(player.key) + '/photo?scope=' + scope,
        remove ? 'DELETE' : 'PUT',
        remove ? undefined : file,
      )
      await cache.invalidateQueries({
        predicate: (q) => q.queryKey[0]?.startsWith('/players'),
      })
      close()
    } catch (e) {
      setError(message(e))
      setBusy(false)
    }
  }
  return (
    <dialog
      className="photo-editor panel"
      ref={dialog}
      aria-labelledby="photo-title"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
      style={kitColor(player)}
    >
      <div className="row">
        <h2 id="photo-title">{player.name} · Player photo</h2>
        <button aria-label="Close" disabled={busy} onClick={close}>
          <X size={16} />
        </button>
      </div>
      {['editor', 'admin'].includes(me?.role) && (
        <div className="pills">
          {['personal', 'shared'].map((value) => (
            <button
              key={value}
              disabled={busy}
              aria-pressed={scope === value}
              className={scope === value ? 'active' : ''}
              onClick={() => {
                if (scope === value) return
                setPreview('')
                setFile(null)
                setScope(value)
                setError('')
              }}
            >
              {value === 'shared' ? 'Shared photo' : 'My photo'}
            </button>
          ))}
        </div>
      )}
      <p className="muted">
        {scope === 'shared'
          ? 'All readers without a personal photo will see this image.'
          : 'Only you will see this photo on player cards and profiles.'}
      </p>
      <div className="portrait-preview">
        {preview || current ? (
          <img
            className="kit-photo"
            src={preview || current}
            alt="Player photo preview"
            onError={() =>
              setError('Could not display this image. Choose another file.')
            }
          />
        ) : (
          <Jersey name={player.name} />
        )}
      </div>
      <label>
        Choose a photo
        <input
          key={scope}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={choose}
        />
      </label>
      <small className="muted">
        JPG, PNG or WebP · Up to 5 MB and 25 megapixels · Centre crop
      </small>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button
          className="primary"
          disabled={busy || !preview}
          onClick={() => submit(false)}
        >
          <Camera size={16} />
          {busy ? 'Saving…' : 'Save photo'}
        </button>
        {current && (
          <button disabled={busy} onClick={() => submit(true)}>
            <Trash2 size={15} />
            Remove photo
          </button>
        )}
      </div>
    </dialog>
  )
}
