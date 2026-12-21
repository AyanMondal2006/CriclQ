import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useData, useDelay, params, day } from './api'
import { PageTitle, Select, Empty, Load } from './ui'
export default function NewsDesk() {
  const [url, set] = useSearchParams(),
    [term, setTerm] = useState(url.get('q') || '')
  const q = useDelay(term),
    category = url.get('category') || '',
    page = Number(url.get('page')) || 1
  const data = useData('/news?' + params({ q, category, page, limit: 12 }))
  const change = (v) =>
    set(
      Object.fromEntries(
        Object.entries({ q, category, page: 1, ...v }).filter(
          ([, value]) => value !== '',
        ),
      ),
    )
  return (
    <>
      <PageTitle title="News desk" />
      <div className="filters">
        <label>
          Search headlines
          <input
            type="search"
            value={term}
            onChange={(e) => {
              setTerm(e.target.value)
              change({ q: e.target.value })
            }}
          />
        </label>
        <Select
          label="Category"
          value={category}
          all="All categories"
          options={data.data?.meta.categories || []}
          onChange={(value) => change({ category: value })}
        />
      </div>
      <Load q={data}>
        {(rows, meta) => (
          <>
            {rows.length ? (
              <div className="cards">
                {rows.map((a) => (
                  <Link
                    className="panel list-card"
                    key={a.key}
                    to={'/news/' + a.key}
                  >
                    <small>
                      {a.category} · {day(a.date)}
                    </small>
                    <h2>{a.title}</h2>
                    {a.summary && <p>{a.summary}</p>}
                    <small>{a.publisher}</small>
                  </Link>
                ))}
              </div>
            ) : (
              <Empty>No published articles match this selection.</Empty>
            )}
            {meta.total > 12 && (
              <div className="actions">
                <button
                  disabled={page < 2}
                  onClick={() => change({ page: page - 1 })}
                >
                  Previous
                </button>
                <span>Page {page}</span>
                <button
                  disabled={page * 12 >= meta.total}
                  onClick={() => change({ page: page + 1 })}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </Load>
    </>
  )
}
