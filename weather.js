const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || '';

export async function fetchForecast(lat, lon) {
  if (!API_KEY) throw new Error('请在 .env 中配置 VITE_OPENWEATHER_API_KEY');
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=zh_cn&cnt=40`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('天气数据获取失败');
  const data = await res.json();
  const byDay = {};
  for (const item of data.list || []) {
    const d = new Date(item.dt * 1000);
    const key = d.toISOString().slice(0, 10);
    if (!byDay[key]) {
      byDay[key] = {
        date: key,
        temps: [],
        humidity: [],
        rain: [],
        wind: [],
      };
    }
    byDay[key].temps.push(item.main?.temp ?? 0);
    byDay[key].humidity.push(item.main?.humidity ?? 0);
    byDay[key].rain.push(item.rain?.['3h'] ?? item.rain?.['1h'] ?? 0);
    byDay[key].wind.push(item.wind?.speed ?? 0);
  }
  return Object.entries(byDay).slice(0, 5).map(([date, v]) => ({
    date,
    temp: (v.temps.reduce((a, b) => a + b, 0) / v.temps.length).toFixed(1),
    humidity: Math.round(v.humidity.reduce((a, b) => a + b, 0) / v.humidity.length),
    rain: (v.rain.reduce((a, b) => a + b, 0)).toFixed(1),
    wind: (v.wind.reduce((a, b) => a + b, 0) / v.wind.length).toFixed(1),
  }));
}
