import { useState } from 'react'
export default function AccountAvatar({ user }) {
  const [failed, setFailed] = useState(null)
  const words = (user.name?.trim() || user.email?.split('@')[0] || '').split(
    /\s+/u,
  )
  const selected = words.length > 1 ? [words[0], words.at(-1)] : words
  const short =
    selected
      .map((w) => Array.from(w)[0])
      .join('')
      .toLocaleUpperCase() || '?'
  return (
    <span className="account-avatar" aria-hidden="true">
      {user.avatarUrl && user.avatarUrl !== failed ? (
        <img
          alt=""
          referrerPolicy="no-referrer"
          src={user.avatarUrl}
          onError={() => setFailed(user.avatarUrl)}
        />
      ) : (
        short
      )}
    </span>
  )
}
