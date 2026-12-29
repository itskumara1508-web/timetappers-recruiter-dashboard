import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

/* Video Reference Palette: Everglade · Plantation · Meadow · Pistachio · Lime Fizz */
const STATUS_COLORS = {
  Shortlisted: '#5da629',
  'Interview Scheduled': '#c2f230',
  'On Hold': '#d99116',
  'New Application': '#8a9b8e',
  Rejected: '#c93b3b',
};

const SOURCE_COLORS = ['#29402d', '#5da629', '#8acc47', '#c2f230', '#3e5943'];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      {label && <div className="custom-tooltip-label">{label}</div>}
      {payload.map((entry, idx) => (
        <div key={idx} className="custom-tooltip-row">
          <span className="flex items-center">
            <span
              className="custom-tooltip-swatch"
              style={{ backgroundColor: entry.color || entry.payload?.fill || '#c2f230' }}
            />
            {entry.name}
          </span>
          <strong className="tabular-nums">{entry.value}</strong>
        </div>
      ))}
    </div>
  );
}

export function ApplicationTrendsChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={275}>
      <AreaChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="ttLimeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#c2f230" stopOpacity={0.42} />
            <stop offset="95%" stopColor="#8acc47" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="ttForestGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3e5943" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#29402d" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="2 4" stroke="var(--chart-grid)" vertical={false} />
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--chart-tick)', fontSize: 11, fontWeight: 600 }}
          dy={8}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--chart-tick)', fontSize: 11 }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="top"
          align="right"
          iconType="square"
          iconSize={8}
          wrapperStyle={{ fontSize: 11, paddingBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}
          formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{value}</span>}
        />
        <Area
          type="monotone"
          dataKey="applications"
          name="Applications"
          stroke="#5da629"
          strokeWidth={2.5}
          fillOpacity={1}
          fill="url(#ttLimeGrad)"
          activeDot={{ r: 5, fill: '#dfff40', stroke: '#29402d', strokeWidth: 2 }}
        />
        <Area
          type="monotone"
          dataKey="shortlisted"
          name="Shortlisted"
          stroke="#29402d"
          strokeWidth={2.1}
          fillOpacity={1}
          fill="url(#ttForestGrad)"
          activeDot={{ r: 4, fill: '#8acc47' }}
        />
        <Line
          type="monotone"
          dataKey="interviews"
          name="Interviews"
          stroke="#c2f230"
          strokeWidth={2.2}
          dot={{ r: 3, fill: '#c2f230', stroke: '#29402d', strokeWidth: 1.2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function StatusDoughnutChart({ data, total }) {
  const nonZero = data.filter((d) => d.value > 0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ position: 'relative', height: 210 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={nonZero.length ? nonZero : [{ name: 'No Data', value: 1 }]}
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {(nonZero.length ? nonZero : [{ name: 'No Data', value: 1 }]).map((entry) => (
                <Cell
                  key={entry.name}
                  fill={STATUS_COLORS[entry.name] || '#cbd5e1'}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <span
            className="tabular-nums font-bold font-display text-primary"
            style={{ fontSize: '1.85rem', lineHeight: 1 }}
          >
            {String(total).padStart(2, '0')}
          </span>
          <span className="micro-label" style={{ marginTop: 4 }}>
            Total
          </span>
        </div>
      </div>

      <div className="flex-col gap-2">
        {data.map((item) => {
          const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
          return (
            <div
              key={item.name}
              className="flex items-center justify-between"
              style={{ fontSize: '0.79rem' }}
            >
              <span className="flex items-center gap-2 text-secondary">
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 2,
                    backgroundColor: STATUS_COLORS[item.name] || '#8a9b8e',
                  }}
                />
                {item.name}
              </span>
              <span className="tabular-nums font-semibold text-primary">
                {item.value}{' '}
                <span className="text-faint font-medium">({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MonthlyHiringChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="2 4" stroke="var(--chart-grid)" vertical={false} />
        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--chart-tick)', fontSize: 11, fontWeight: 600 }}
          dy={8}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--chart-tick)', fontSize: 11 }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="top"
          align="right"
          iconType="square"
          iconSize={8}
          wrapperStyle={{ fontSize: 11, paddingBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}
          formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{value}</span>}
        />
        <Bar dataKey="applications" name="Applications" fill="#29402d" radius={[3, 3, 0, 0]} maxBarSize={24} />
        <Bar dataKey="shortlisted" name="Shortlisted" fill="#5da629" radius={[3, 3, 0, 0]} maxBarSize={24} />
        <Bar dataKey="interviews" name="Interviews" fill="#8acc47" radius={[3, 3, 0, 0]} maxBarSize={24} />
        <Bar dataKey="hired" name="Hired" fill="#c2f230" radius={[3, 3, 0, 0]} maxBarSize={24} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SourceAnalysisChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={56}
          outerRadius={92}
          paddingAngle={3}
          dataKey="value"
          nameKey="name"
          stroke="none"
        >
          {data.map((entry, idx) => (
            <Cell key={entry.name} fill={SOURCE_COLORS[idx % SOURCE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="square"
          iconSize={8}
          wrapperStyle={{ fontSize: 11, paddingTop: 6 }}
          formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ExperienceDistributionChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ top: 6, right: 20, left: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="2 4" stroke="var(--chart-grid)" horizontal={false} />
        <XAxis
          type="number"
          allowDecimals={false}
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--chart-tick)', fontSize: 11 }}
        />
        <YAxis
          type="category"
          dataKey="band"
          axisLine={false}
          tickLine={false}
          width={76}
          tick={{ fill: 'var(--chart-tick)', fontSize: 11, fontWeight: 600 }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="count" name="Candidates" radius={[0, 4, 4, 0]} barSize={22}>
          {data.map((entry, idx) => (
            <Cell
              key={entry.band}
              fill={['#c2f230', '#8acc47', '#5da629', '#3e5943'][idx % 4]}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ConversionTrendLine({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="2 4" stroke="var(--chart-grid)" vertical={false} />
        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--chart-tick)', fontSize: 11, fontWeight: 600 }}
          dy={8}
        />
        <YAxis
          unit="%"
          axisLine={false}
          tickLine={false}
          tick={{ fill: 'var(--chart-tick)', fontSize: 11 }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="rate"
          name="Conversion %"
          stroke="#5da629"
          strokeWidth={2.6}
          dot={{ r: 4, fill: '#dfff40', stroke: '#29402d', strokeWidth: 1.8 }}
          activeDot={{ r: 6, fill: '#c2f230', stroke: '#141c16', strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
