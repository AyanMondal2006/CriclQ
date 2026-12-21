import { useRef } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Legend,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { Download } from 'lucide-react'
import { Empty } from './ui'
export function download(name, url) {
  const a = document.createElement('a')
  a.download = name
  a.href = url
  a.click()
}
export function csv(name, rows) {
  const escape = (v) =>
    '"' +
    String(v ?? '')
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"'
  const url = URL.createObjectURL(
    new Blob(
      ['\ufeff' + rows.map((row) => row.map(escape).join(',')).join('\r\n')],
      { type: 'text/csv;charset=utf-8' },
    ),
  )
  download(name + '.csv', url)
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
export default function Chart({
  title,
  data,
  series = ['runs'],
  x = 'name',
  type = 'bar',
}) {
  const ref = useRef(null)
  async function png() {
    const svg = ref.current?.querySelector('svg.recharts-surface')
    if (!svg) return
    const clone = svg.cloneNode(true)
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    const { width, height } = svg.getBoundingClientRect(),
      canvas = document.createElement('canvas')
    canvas.width = width * 2
    canvas.height = height * 2
    const c = canvas.getContext('2d'),
      img = new Image()
    img.onload = () => {
      c.fillStyle = getComputedStyle(document.body).getPropertyValue('--card')
      c.fillRect(0, 0, canvas.width, canvas.height)
      c.drawImage(img, 0, 0, canvas.width, canvas.height)
      download(title + '.png', canvas.toDataURL())
    }
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(new XMLSerializer().serializeToString(clone))
  }
  const Graph =
      { bar: BarChart, line: LineChart, area: AreaChart }[type] || BarChart,
    Mark = { bar: Bar, line: Line, area: Area }[type] || Bar
  return (
    <section className="panel">
      <div className="section-title">
        <h2>{title}</h2>
        {data.length > 0 && (
          <button onClick={png} aria-label={'Download ' + title + ' PNG'}>
            <Download size={15} /> PNG
          </button>
        )}
      </div>
      {data.length ? (
        <div className="chart" ref={ref} role="img" aria-label={title}>
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <Graph
              data={data}
              margin={{ left: -12, right: 14, bottom: 8, top: 10 }}
            >
              <CartesianGrid
                stroke="#415064"
                strokeOpacity={0.32}
                vertical={false}
              />
              <XAxis dataKey={x} tick={{ fill: '#8999aa', fontSize: 11 }} />
              <YAxis tick={{ fill: '#8999aa', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: '#111c2a',
                  color: '#fff',
                  border: '1px solid #516176',
                }}
              />
              <Legend />
              {series.map((s, i) => (
                <Mark
                  key={s}
                  dataKey={s}
                  stroke={['#45c994', '#76a9ff', '#ffb66e', '#c59aee'][i % 4]}
                  fill={['#45c994', '#76a9ff', '#ffb66e', '#c59aee'][i % 4]}
                  strokeWidth={2}
                  fillOpacity={type === 'area' ? 0.25 : 1}
                  isAnimationActive={false}
                  dot={type === 'line' ? false : undefined}
                />
              ))}
            </Graph>
          </ResponsiveContainer>
        </div>
      ) : (
        <Empty>No innings in this selection.</Empty>
      )}
    </section>
  )
}
