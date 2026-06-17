import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, RadialLinearScale,
  Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Bar, Line, Scatter, Pie, Doughnut, Radar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, RadialLinearScale,
  Title, Tooltip, Legend, Filler
)

const PALETTE = [
  '#e8ff47', '#47ffe8', '#ff6b6b', '#c084fc',
  '#60a5fa', '#fb923c', '#34d399', '#f472b6'
]

const CHART_COMPONENTS = { bar: Bar, line: Line, scatter: Scatter, pie: Pie, doughnut: Doughnut, radar: Radar }

const BASE_OPTIONS = {
  responsive: true,
  maintainAspectRatio: true,
  animation: { duration: 500, easing: 'easeOutQuart' },
  plugins: {
    legend: {
      labels: {
        color: '#f0f0f0',
        font: { family: "'JetBrains Mono'", size: 11 },
        padding: 16,
        boxWidth: 12,
      }
    },
    tooltip: {
      backgroundColor: '#18181c',
      borderColor: '#2a2a30',
      borderWidth: 1,
      titleColor: '#e8ff47',
      bodyColor: '#f0f0f0',
      padding: 10,
      cornerRadius: 6,
    }
  },
  scales: {
    x: { ticks: { color: '#6b6b78', maxRotation: 45, font: { size: 10 } }, grid: { color: '#1e1e24' } },
    y: { ticks: { color: '#6b6b78', font: { size: 10 } }, grid: { color: '#1e1e24' } }
  }
}

const NO_SCALE_OPTS = { ...BASE_OPTIONS, scales: {} }

export default function ChartMessage({ chart }) {
  if (!chart) return null

  const type = chart.chartType || 'bar'
  const Component = CHART_COMPONENTS[type] || Bar

  // Enrich datasets with colors
  const datasets = (chart.data?.datasets || []).map((ds, i) => {
    const isPie = ['pie', 'doughnut'].includes(type)
    return {
      ...ds,
      backgroundColor: ds.backgroundColor || (
        isPie
          ? (ds.data || []).map((_, j) => PALETTE[j % PALETTE.length] + 'cc')
          : PALETTE[i % PALETTE.length] + '55'
      ),
      borderColor: ds.borderColor || (
        isPie
          ? (ds.data || []).map((_, j) => PALETTE[j % PALETTE.length])
          : PALETTE[i % PALETTE.length]
      ),
      borderWidth: ds.borderWidth ?? (isPie ? 2 : 1.5),
      pointBackgroundColor: ds.pointBackgroundColor || PALETTE[i % PALETTE.length],
      pointRadius: ds.pointRadius ?? 3,
      tension: ds.tension ?? 0.4,
    }
  })

  const data = { labels: chart.data?.labels || [], datasets }
  const isPieOrDoughnut = ['pie', 'doughnut', 'radar'].includes(type)

  return (
    <div style={{
      marginTop: 12,
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      padding: '16px 20px',
    }}>
      <div style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        fontSize: 13,
        color: 'var(--text)',
        marginBottom: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        <div style={{ width: 3, height: 14, background: 'var(--accent)', borderRadius: 2, flexShrink: 0 }} />
        {chart.title || 'Chart'}
      </div>
      <div style={{ maxHeight: 360 }}>
        <Component
          data={data}
          options={isPieOrDoughnut ? NO_SCALE_OPTS : BASE_OPTIONS}
        />
      </div>
    </div>
  )
}
