import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function WeatherChart({ data }) {
  if (!data?.length) return <p className="chart-empty">请先选择地点获取预报</p>;
  return (
    <div className="weather-chart">
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
          <YAxis yAxisId="left" stroke="#3b82f6" tick={{ fill: '#94a3b8' }} />
          <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{ fill: '#94a3b8' }} />
          <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
            labelStyle={{ color: '#e2e8f0' }} />
          <Legend />
          <Line yAxisId="left" type="monotone" dataKey="temp" name="温度(℃)" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
          <Line yAxisId="left" type="monotone" dataKey="humidity" name="湿度(%)" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6' }} />
          <Line yAxisId="right" type="monotone" dataKey="rain" name="降水(mm)" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
