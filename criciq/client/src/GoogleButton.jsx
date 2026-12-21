import { useEffect, useRef, useState } from 'react'
import { api, message, useData } from './api'
let library
function loadGoogle() {
  if (window.google?.accounts?.id)
    return Promise.resolve(window.google.accounts.id)
  if (!library)
    library = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.referrerPolicy = 'strict-origin-when-cross-origin'
      function failed() {
        script.remove()
        library = null
        reject(Error('Google sign-in could not load.'))
      }
      script.onload = () => {
        const id = window.google?.accounts?.id
        if (id) resolve(id)
        else failed()
      }
      script.onerror = failed
      document.head.appendChild(script)
    })
  return library
}
export default function GoogleButton({ link = false, onSuccess }) {
  const config = useData('/auth/google/config', { staleTime: 0, retry: false }),
    slot = useRef(null),
    success = useRef(onSuccess)
  const [error, setError] = useState(''),
    [attempt, setAttempt] = useState(0)
  const clientId = config.data?.data.clientId,
    nonce = config.data?.data.nonce
  useEffect(() => {
    success.current = onSuccess
  }, [onSuccess])
  useEffect(() => {
    if (!clientId || !nonce || !slot.current) return
    let active = true
    const target = slot.current
    loadGoogle()
      .then((id) => {
        if (!active) return
        id.initialize({
          client_id: clientId,
          nonce,
          auto_select: false,
          callback: async ({ credential }) => {
            try {
              const r = await api(
                link ? '/auth/google/link' : '/auth/google',
                'POST',
                { credential },
              )
              if (active) success.current(r)
            } catch (e) {
              if (active) setError(message(e))
            }
          },
        })
        id.renderButton(target, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
        })
      })
      .catch((e) => {
        if (active) setError(message(e))
      })
    return () => {
      active = false
      target.replaceChildren()
    }
  }, [clientId, nonce, link, attempt])
  if (!clientId) return null
  return (
    <div className="google-action">
      {link && <p>Connect your Google account to use its profile photo.</p>}
      <div ref={slot} />
      {error && (
        <p role="alert">
          {error}{' '}
          <button
            type="button"
            onClick={async () => {
              setError('')
              await config.refetch()
              setAttempt((v) => v + 1)
            }}
          >
            Retry Google sign-in
          </button>
        </p>
      )}
    </div>
  )
}
