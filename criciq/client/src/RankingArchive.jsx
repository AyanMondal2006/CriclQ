import { useState } from 'react'
import { useData, params } from './api'
import { Load, Section, Select, Table, Empty } from './ui'
export default function RankingArchive() {
  const [format, f] = useState('ODI'),
    [category, c] = useState('Batting'),
    [gender, g] = useState('Men'),
    [date, d] = useState('')
  const q = useData(
    '/rankings/snapshots?' + params({ format, category, gender, date }),
  )
  return (
    <Section title="Published ranking snapshots">
      <div className="filters">
        <Select
          label="Ranking format"
          value={format}
          onChange={(v) => {
            f(v)
            d('')
          }}
          options={['Test', 'ODI', 'T20I']}
        />
        <Select
          label="Discipline"
          value={category}
          onChange={(v) => {
            c(v)
            d('')
          }}
          options={['Batting', 'Bowling', 'All-rounders', 'Teams']}
        />
        <Select
          label="Competition group"
          value={gender}
          onChange={(v) => {
            g(v)
            d('')
          }}
          options={['Men', 'Women']}
        />
        <Select
          label="Snapshot date"
          value={date}
          all="Latest"
          options={q.data?.meta.dates || []}
          onChange={d}
        />
      </div>
      <Load q={q}>
        {(r) =>
          r ? (
            <>
              <p>
                {r.publisher} · {r.date} ·{' '}
                <a href={r.url} target="_blank" rel="noreferrer">
                  Source publication ↗
                </a>
              </p>
              <Table
                headers={['Rank', 'Name', 'Rating', 'Change']}
                rows={r.rows.map((x) => [x.rank, x.name, x.rating, x.change])}
              />
            </>
          ) : (
            <Empty>No sourced snapshot for this selection.</Empty>
          )
        }
      </Load>
    </Section>
  )
}
