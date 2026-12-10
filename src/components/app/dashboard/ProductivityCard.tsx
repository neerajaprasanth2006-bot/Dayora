import { useMemo, useState } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatShortDate, fromISODate, lastNDays, todayISO, weekdayShort } from '../../../lib/date'
import { taskStats } from '../../../lib/metrics'
import { usePreview } from '../../../lib/preview-store'
import { cn } from '../../../lib/utils'
import { Card, CardHeading } from '../../ui/Card'
import { Segmented } from '../../ui/Segmented'

type Range = '7' | '14'

export function ProductivityCard() {
  const { data } = usePreview()
  const [range, setRange] = useState<Range>('7')
  const today = todayISO()

  const points = useMemo(() => {
    const days = lastNDays(Number(range), today)
    return days.map((date) => {
      const stats = taskStats(data.tasks, date)
      return {
        date,
        axis: range === '7' ? weekdayShort(date) : String(fromISODate(date).getDate()),
        full: formatShortDate(date),
        completed: stats.done,
        planned: stats.total,
      }
    })
  }, [data.tasks, range, today])

  const summary = useMemo(() => {
    const completed = points.reduce((sum, point) => sum + point.completed, 0)
    const planned = points.reduce((sum, point) => sum + point.planned, 0)
    const best = points.reduce(
      (current, point) => (point.completed > current.completed ? point : current),
      points[0],
    )
    return {
      completed,
      planned,
      rate: planned === 0 ? 0 : Math.round((completed / planned) * 100),
      best,
    }
  }, [points])

  return (
    <Card className="p-5">
      <CardHeading
        title="Productivity overview"
        description="Planned and completed tasks, calculated from records you saved."
        action={
          <Segmented<Range>
            label="Productivity chart range"
            value={range}
            onChange={setRange}
            options={[
              { value: '7', label: '7 days' },
              { value: '14', label: '14 days' },
            ]}
          />
        }
      />

      <div className="mt-4 flex items-center gap-4 text-[10px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-lilac-600" />
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0 w-4 border-t border-dashed border-lilac-300" />
          Planned
        </span>
      </div>

      <div className="mt-1 h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={points} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="dayoraCompletedFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#9578f5" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#9578f5" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#efeaf8" strokeDasharray="3 6" vertical={false} />
            <XAxis
              dataKey="axis"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#8a829e', fontSize: 10 }}
              dy={6}
              minTickGap={12}
            />
            <YAxis
              width={36}
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#a49bb8', fontSize: 10 }}
            />
            <Tooltip
              cursor={{ stroke: '#d9cdf6', strokeWidth: 1, strokeDasharray: '3 4' }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null
                const point = payload[0]?.payload as (typeof points)[number] | undefined
                if (!point) return null
                return (
                  <div className="rounded-xl border border-line bg-white/95 px-3 py-2 shadow-lift backdrop-blur">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                      {point.full}
                    </p>
                    <p className="mt-1 text-[12px] font-semibold text-ink">
                      {point.completed} completed
                    </p>
                    <p className="text-[10px] text-muted">{point.planned} planned</p>
                  </div>
                )
              }}
            />
            <Area
              type="monotone"
              dataKey="completed"
              stroke="#7f5ce8"
              strokeWidth={2.4}
              fill="url(#dayoraCompletedFill)"
              dot={false}
              activeDot={{ r: 4, fill: '#7f5ce8', stroke: '#ffffff', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="planned"
              stroke="#cbbafd"
              strokeWidth={1.6}
              strokeDasharray="4 5"
              dot={false}
              activeDot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line/70 pt-4">
        <div>
          <p className="text-[9.5px] font-medium uppercase tracking-[0.12em] text-muted">
            Completed
          </p>
          <p className="mt-1 text-[17px] font-semibold leading-none tabular-nums text-ink">
            {summary.completed}
          </p>
          <p className="mt-1 text-[10px] text-muted">of {summary.planned} planned</p>
        </div>
        <div>
          <p className="text-[9.5px] font-medium uppercase tracking-[0.12em] text-muted">
            Completion
          </p>
          <p className="mt-1 text-[17px] font-semibold leading-none tabular-nums text-ink">
            {summary.rate}%
          </p>
          <p className="mt-1 text-[10px] text-muted">across {range} days</p>
        </div>
        <div>
          <p className="text-[9.5px] font-medium uppercase tracking-[0.12em] text-muted">
            Best day
          </p>
          <p className="mt-1 text-[17px] font-semibold leading-none text-ink">
            {summary.best?.axis ?? '—'}
          </p>
          <p className={cn('mt-1 text-[10px] text-muted')}>
            {summary.best ? `${summary.best.completed} completed` : 'No records yet'}
          </p>
        </div>
      </div>
    </Card>
  )
}
