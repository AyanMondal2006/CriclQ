import { useState } from 'react'
import { useData, shown } from './api'
import { Section, Select, Table, Load } from './ui'
const fields = ['won', 'lost', 'drawn', 'tied', 'other']
export function TeamStats({ team }) {
  const [key, set] = useState(''),
    options = useData('/teams'),
    second = useData(key ? '/teams/' + key + '/stats' : null)
  const summary = team.stats
  if (!summary) return null
  return (
    <>
      <Section title="Team performance">
        <p>
          {summary.sample} completed matches covered · Recent results{' '}
          {summary.form.join(', ') || 'unavailable'}
        </p>
        <Table
          headers={[
            'Won',
            'Lost',
            'Drawn',
            'Tied',
            'Other',
            'Highest innings',
            'Lowest innings',
          ]}
          rows={[
            [
              ...fields.map((k) => summary.outcomes[k]),
              shown(summary.highest),
              shown(summary.lowest),
            ],
          ]}
        />
        <Table
          headers={['Opposition', 'Matches', 'Won', 'Lost']}
          rows={Object.entries(summary.opposition).map(([op, v]) => [
            op,
            v.matches,
            v.won,
            v.lost,
          ])}
        />
      </Section>
      <Section title="Compare teams">
        <Select
          label="Second team"
          value={key}
          onChange={set}
          all="Choose another team"
          options={(options.data?.data || [])
            .filter((t) => t.name !== team.name)
            .map((t) => [t.key, t.name])}
        />
        {key && (
          <Load q={second}>
            {(other) => (
              <Table
                headers={['Result', team.name, other.name]}
                rows={fields.map((k) => [
                  k,
                  summary.outcomes[k],
                  other.stats.outcomes[k],
                ])}
              />
            )}
          </Load>
        )}
      </Section>
    </>
  )
}
