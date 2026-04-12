import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  ComposedChart
} from 'recharts';

/**
 * ResultAnalyzer Component
 * 
 * Visualizes CGPA trends and projects future performance using linear regression.
 * Built with Recharts and Tailwind CSS.
 * 
 * @param {Array} data - Array of objects like { semester: "Sem 1", cgpa: 8.2 }
 */
const ResultAnalyzer = ({ data = null }) => {
  // Default sample data fallback
  const sampleData = [
    { semester: "Sem 1", cgpa: 7.8 },
    { semester: "Sem 2", cgpa: 8.1 },
    { semester: "Sem 3", cgpa: 8.4 },
    { semester: "Sem 4", cgpa: 8.2 },
    { semester: "Sem 5", cgpa: 8.5 },
  ];

  const actualData = data || sampleData;

  // 1. Linear Regression Logic (y = mx + b)
  const calculateRegression = (pts) => {
    const n = pts.length;
    if (n < 2) return { m: 0, b: pts[0]?.cgpa || 0 };

    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    pts.forEach((pt, i) => {
      sumX += i;
      sumY += pt.cgpa;
      sumXY += i * pt.cgpa;
      sumX2 += i * i;
    });

    const m = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const b = (sumY - m * sumX) / n;
    return { m, b };
  };

  const { m, b } = calculateRegression(actualData);

  // 2. Prepare Chart Data (Actual + Projection)
  const lastSemNum = parseInt(actualData[actualData.length - 1].semester.replace(/[^\d]/g, '')) || actualData.length;
  
  const chartData = actualData.map((pt, i) => ({
    ...pt,
    projected: m * i + b,
    isProjected: false,
  }));

  // Add 3 semesters of projection
  for (let i = 1; i <= 3; i++) {
    const nextIndex = actualData.length + i - 1;
    chartData.push({
      semester: `Sem ${lastSemNum + i} (P)`,
      cgpa: null, // Actual is null
      projected: m * nextIndex + b,
      isProjected: true,
    });
  }

  // 3. Metrics Calculation
  const cgpas = actualData.map(d => d.cgpa);
  const currentCGPA = cgpas[cgpas.length - 1].toFixed(2);
  const highestCGPA = Math.max(...cgpas).toFixed(2);
  const lowestCGPA = Math.min(...cgpas).toFixed(2);
  
  let trend = "stable";
  if (m > 0.05) trend = "rising";
  else if (m < -0.05) trend = "falling";

  const trendConfig = {
    rising: { label: "Rising", color: "text-green-600", bg: "bg-green-50", icon: "↑" },
    stable: { label: "Stable", color: "text-blue-600", bg: "bg-blue-50", icon: "→" },
    falling: { label: "Falling", color: "text-red-600", bg: "bg-red-50", icon: "↓" },
  };

  return (
    <div className="w-full space-y-6 p-6 bg-white rounded-2xl shadow-sm border border-slate-100">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Current CGPA" value={currentCGPA} color="text-blue-600" />
        <MetricCard label="Highest CGPA" value={highestCGPA} color="text-emerald-600" />
        <MetricCard label="Lowest CGPA" value={lowestCGPA} color="text-slate-600" />
        <div className={`p-4 rounded-xl border border-slate-100 ${trendConfig[trend].bg}`}>
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Trend Direction</p>
          <div className="flex items-center mt-1">
            <span className={`text-2xl font-bold ${trendConfig[trend].color}`}>{trendConfig[trend].label}</span>
            <span className={`ml-2 text-2xl ${trendConfig[trend].color}`}>{trendConfig[trend].icon}</span>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-800">CGPA Performance Trend</h3>
          <div className="flex space-x-4 text-xs font-medium">
            <div className="flex items-center">
              <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
              <span className="text-slate-600">Actual CGPA</span>
            </div>
            <div className="flex items-center">
              <span className="w-3 h-3 border-2 border-dashed border-amber-500 rounded-full mr-2"></span>
              <span className="text-slate-600">Projected Trend</span>
            </div>
          </div>
        </div>

        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCgpa" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="semester" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12 }}
                dy={10}
              />
              <YAxis 
                domain={[5, 10]} 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Actual Area */}
              <Area 
                type="monotone" 
                dataKey="cgpa" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorCgpa)" 
                activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
                isAnimationActive={true}
              />

              {/* Projection Line */}
              <Line 
                type="monotone" 
                dataKey="projected" 
                stroke="#f59e0b" 
                strokeWidth={2}
                strokeDasharray="5 5" 
                dot={false}
                activeDot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ label, value, color }) => (
  <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{label}</p>
    <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 shadow-xl rounded-lg border border-slate-100">
        <p className="text-sm font-bold text-slate-800 mb-2">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center space-x-2 text-sm">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
            <span className="text-slate-500">{entry.name}:</span>
            <span className="font-bold text-slate-800">{entry.value?.toFixed(2)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default ResultAnalyzer;
