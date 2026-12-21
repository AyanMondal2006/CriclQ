import { useState } from 'react'
import { Section, Select, Table } from './ui'
import Chart from './Chart'
export default function ProfileAnalytics({ player }) {
  const [group, set] = useState('Year'),
    [size, setSize] = useState('10')
  const rows = player.history,
    totals = new Map(),
    out = (a, b, f = 1) => (b ? Math.round(((a * f) / b) * 100) / 100 : null)
  let career = 0
  const bats = rows.filter((r) => r.batInnings),
    timeline = bats.map((r, i) => ({
      name: String(i + 1),
      career: (career += r.runs),
    }))
  for (const r of rows) {
    const k =
      group === 'Year'
        ? r.date.slice(0, 4)
        : group === 'Venue'
          ? r.venue
          : group === 'Innings'
            ? r.innings
            : r.opposition
    const v = totals.get(k) || {
      runs: 0,
      wickets: 0,
      balls: 0,
      outs: 0,
      batInnings: 0,
    }
    for (const prop of Object.keys(v)) v[prop] += r[prop] || 0
    totals.set(k, v)
  }
  return (
    <>
      <Section title="Performance splits">
        <Select
          label="Group innings by"
          value={group}
          options={['Year', 'Opposition', 'Venue', 'Innings']}
          onChange={set}
        />
        <Table
          headers={[
            group,
            'Batting innings',
            'Runs',
            'Average',
            'Strike rate',
            'Wickets',
          ]}
          rows={[...totals].map(([k, v]) => [
            k,
            v.batInnings,
            v.runs,
            out(v.runs, v.outs),
            out(v.runs, v.balls, 100),
            v.wickets,
          ])}
        />
      </Section>
      <Chart
        title="Career progression"
        data={timeline}
        series={['career']}
        type="area"
      />
      <Section title="Recent innings log">
        <Select
          label="Sample size"
          value={size}
          options={['5', '10', '20']}
          onChange={setSize}
        />
        <Table
          headers={['Date', 'Opposition', 'Runs', 'Balls', 'Result']}
          rows={bats
            .slice(-Number(size))
            .reverse()
            .map((h) => [
              h.date,
              h.opposition,
              h.runs,
              h.balls,
              h.outs ? 'Out' : 'Not out',
            ])}
        />
      </Section>
    </>
  )
}
