import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts/core'
import {
  RadarChart,
  HeatmapChart,
  BoxplotChart,
  ScatterChart,
  BarChart,
  PieChart,
  LineChart,
} from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  RadarComponent,
  VisualMapComponent,
  DataZoomComponent,
  AriaComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { Section, Select, Empty } from './ui'
import { download } from './Chart'
echarts.use([
  RadarChart,
  HeatmapChart,
  BoxplotChart,
  ScatterChart,
  BarChart,
  PieChart,
  LineChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  RadarComponent,
  VisualMapComponent,
  DataZoomComponent,
  AriaComponent,
  CanvasRenderer,
])
const types = [
  'Scoring distribution',
  'Innings histogram',
  'Opposition heatmap',
  'Innings scatter',
  'Score box plot',
  'Rolling average',
  'Format percentile radar',
]
function quantile(numbers, p) {
  const i = (numbers.length - 1) * p,
    l = Math.floor(i)
  return numbers[l] + (numbers[Math.ceil(i)] - numbers[l]) * (i - l)
}
function spec(rows, type) {
  const bats = rows.map((p) => p.history.filter((h) => h.batInnings))
  if (type === 'Format percentile radar') {
    const valid = rows.filter((p) => p.percentiles)
    if (!valid.length) return null
    return {
      radar: {
        indicator: [
          'Batting average',
          'Strike rate',
          'Boundary run %',
          'Non-dot ball %',
        ].map((name) => ({ name, max: 100 })),
        radius: '58%',
      },
      series: [
        {
          type: 'radar',
          data: valid.map((p) => ({ name: p.name, value: p.percentiles })),
        },
      ],
    }
  }
  if (!bats.some((b) => b.length)) return null
  if (type === 'Scoring distribution') {
    const s = rows[0].stats
    if (!s?.runs) return null
    return {
      series: [
        {
          type: 'pie',
          radius: ['32%', '62%'],
          data: [
            { name: 'Fours', value: s.fours * 4 },
            { name: 'Sixes', value: s.sixes * 6 },
            { name: 'Other runs', value: s.runs - s.fours * 4 - s.sixes * 6 },
          ],
        },
      ],
    }
  }
  const grid = { top: 44, right: 22, left: 64, bottom: 54 }
  if (type === 'Opposition heatmap') {
    const opponents = [...new Set(bats.flat().map((h) => h.opposition))].sort(),
      points = []
    bats.forEach((list, i) =>
      opponents.forEach((op, j) => {
        const games = list.filter((h) => h.opposition === op)
        if (games.length)
          points.push([j, i, games.reduce((s, h) => s + h.runs, 0)])
      }),
    )
    return {
      grid: { ...grid, left: 110, bottom: 80 },
      xAxis: {
        type: 'category',
        data: opponents,
        axisLabel: { hideOverlap: true },
      },
      yAxis: { type: 'category', data: rows.map((p) => p.name) },
      visualMap: {
        min: 0,
        max: Math.max(1, ...points.map((x) => x[2])),
        orient: 'horizontal',
        bottom: 0,
        left: 'center',
        calculable: true,
      },
      series: [{ type: 'heatmap', data: points, label: { show: true } }],
    }
  }
  if (type === 'Score box plot')
    return {
      grid,
      xAxis: { type: 'category', data: rows.map((p) => p.name) },
      yAxis: { type: 'value', name: 'Runs' },
      series: [
        {
          type: 'boxplot',
          data: bats.map((arr) => {
            const scores = arr.map((h) => h.runs).sort((a, b) => a - b)
            return scores.length
              ? [0, 0.25, 0.5, 0.75, 1].map((p) => quantile(scores, p))
              : null
          }),
        },
      ],
    }
  if (type === 'Innings scatter')
    return {
      grid,
      xAxis: { type: 'value', name: 'Balls' },
      yAxis: { type: 'value', name: 'Runs' },
      series: rows.map((p, i) => ({
        type: 'scatter',
        name: p.name,
        symbol: ['circle', 'diamond', 'triangle', 'rect'][i],
        data: bats[i].map((h) => [h.balls, h.runs]),
      })),
    }
  if (type === 'Rolling average')
    return {
      grid,
      xAxis: {
        type: 'category',
        name: 'Innings',
        data: Array.from(
          { length: Math.max(...bats.map((b) => b.length)) },
          (_, i) => i + 1,
        ),
      },
      yAxis: { type: 'value', name: 'Runs / out' },
      dataZoom: [{ type: 'inside' }],
      series: rows.map((p, i) => ({
        type: 'line',
        name: p.name,
        data: bats[i].map((_, j) => {
          const last = bats[i].slice(Math.max(0, j - 4), j + 1),
            outs = last.reduce((n, h) => n + h.outs, 0)
          return last.length === 5 && outs
            ? Math.round((100 * last.reduce((n, h) => n + h.runs, 0)) / outs) /
                100
            : null
        }),
      })),
    }
  const bins = ['0–9', '10–24', '25–49', '50–74', '75–99', '100+']
  return {
    grid,
    xAxis: { type: 'category', data: bins },
    yAxis: { type: 'value', name: 'Innings' },
    series: rows.map((p, i) => {
      const count = Array(6).fill(0)
      for (const h of bats[i])
        count[
          h.runs < 10
            ? 0
            : h.runs < 25
              ? 1
              : h.runs < 50
                ? 2
                : h.runs < 75
                  ? 3
                  : h.runs < 100
                    ? 4
                    : 5
        ]++
      return { type: 'bar', name: p.name, data: count }
    }),
  }
}
export default function AdvancedChart({ rows }) {
  const [type, set] = useState(types[0]),
    ref = useRef(null),
    chart = useRef(null)
  const available = !!spec(rows, type)
  useEffect(() => {
    if (!ref.current) return
    const plot = echarts.init(ref.current, null, { renderer: 'canvas' })
    chart.current = plot
    const draw = () => {
      const style = getComputedStyle(document.documentElement)
      plot.setOption(
        {
          animation: false,
          backgroundColor: style.getPropertyValue('--card').trim(),
          textStyle: { color: style.getPropertyValue('--muted').trim() },
          color: ['#40c791', '#76a9ff', '#ffb66e', '#bf94eb'],
          aria: { enabled: true, decal: { show: true } },
          tooltip: { trigger: 'item', confine: true },
          legend: {
            top: 0,
            textStyle: { color: style.getPropertyValue('--muted').trim() },
          },
          ...spec(rows, type),
        },
        true,
      )
    }
    draw()
    const resize = new ResizeObserver(() => plot.resize()),
      theme = new MutationObserver(draw)
    resize.observe(ref.current)
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    return () => {
      theme.disconnect()
      resize.disconnect()
      plot.dispose()
      chart.current = null
    }
  }, [rows, type, available])
  return (
    <Section title="Statistical visualizations">
      <div className="filters">
        <Select
          label="Visualization"
          value={type}
          onChange={set}
          options={types}
        />
        {available && (
          <button
            onClick={() =>
              download(
                type + '.png',
                chart.current.getDataURL({ pixelRatio: 2 }),
              )
            }
          >
            Download PNG
          </button>
        )}
      </div>
      {available ? (
        <div role="img" aria-label={type}>
          <div ref={ref} className="chart" />
        </div>
      ) : (
        <Empty>
          {type.includes('radar')
            ? 'Select one format with five eligible batters and five recorded innings per compared batter.'
            : 'Insufficient innings for this chart.'}
        </Empty>
      )}
      {type === 'Scoring distribution' && (
        <small>Runs scored by {rows[0]?.name}.</small>
      )}
      {type.includes('radar') && (
        <small>
          Percentile among batters in the selected format with ≥5 batting
          innings. Higher values indicate a higher rate, average, or non-dot
          share.
        </small>
      )}
    </Section>
  )
}
