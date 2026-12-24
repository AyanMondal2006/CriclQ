import axios from 'axios'
import { useQuery, QueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
export const cache = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 20000,
      retry: (n, e) => n === 0 && e.response?.status >= 500,
      refetchOnWindowFocus: false,
    },
  },
})
const http = axios.create({
  baseURL: '/api/v1',
  timeout: 20000,
  headers: { 'X-CricIQ-Request': '1' },
})
let refreshing = null
http.interceptors.response.use(
  (r) => r,
  async (error) => {
    const config = error.config
    if (
      error.response?.status === 401 &&
      error.response.data?.refreshable !== false &&
      !config.retried &&
      ![
        '/auth/login',
        '/auth/register',
        '/auth/refresh',
        '/auth/logout',
        '/auth/google',
      ].includes(config.url)
    ) {
      config.retried = true
      refreshing ||= http
        .post('/auth/refresh')
        .catch((e) => {
          if (
            e.response?.status === 401 &&
            cache.getQueryData(['/auth/profile'])?.data
          ) {
            cache.setQueryData(['/auth/profile'], { data: null })
            cache.removeQueries({
              predicate: (q) => q.queryKey[0] !== '/auth/profile',
            })
          }
          throw e
        })
        .finally(() => {
          refreshing = null
        })
      await refreshing
      return http.request(config)
    }
    throw error
  },
)
export async function api(url, method = 'GET', data) {
  const headers =
    data instanceof File ? { 'Content-Type': data.type } : undefined
  const r = await http.request({ url, method, data, headers })
  return r.data
}
export function useData(url, options = {}) {
  return useQuery({
    queryKey: [url],
    queryFn: ({ signal }) =>
      http
        .get(url, { signal })
        .then((r) => r.data)
        .catch((e) => {
          if (url === '/auth/profile' && e.response?.status === 401)
            return { data: null }
          throw e
        }),
    enabled: !!url,
    ...options,
  })
}
export function useMe() {
  const q = useData('/auth/profile', { retry: false, staleTime: 120000 })
  return q.data?.data
}
export const message = (e) =>
  e.response?.data?.error || e.message || 'Request failed'
export function params(obj) {
  return new URLSearchParams(
    Object.entries(obj).filter(
      ([, v]) => v !== undefined && v !== null && v !== '',
    ),
  ).toString()
}
export function useDelay(s) {
  const [v, set] = useState(s)
  useEffect(() => {
    const t = setTimeout(() => set(s), 220)
    return () => clearTimeout(t)
  }, [s])
  return v
}
export function resetQueries() {
  cache.clear()
  return cache.invalidateQueries()
}
export const formatOvers = (v, n = 6) =>
  v == null ? '—' : Math.floor(v / n) + '.' + (v % n)
export const day = (value) =>
  value
    ? new Date(value.slice(0, 10) + 'T12:00:00Z').toLocaleDateString(
        undefined,
        { day: 'numeric', month: 'short', year: 'numeric' },
      )
    : 'Date unavailable'
export const initials = (name) =>
  name
    ?.split(' ')
    .filter(Boolean)
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
export const shown = (v) => (v == null ? '—' : v)
