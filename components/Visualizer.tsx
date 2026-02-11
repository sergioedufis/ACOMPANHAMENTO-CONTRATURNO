
import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter
} from 'recharts';
import { DataRow, ChartConfig } from '../types';

interface VisualizerProps {
  data: DataRow[];
  config: ChartConfig;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const Visualizer: React.FC<VisualizerProps> = ({ data, config }) => {
  // Ensure we only use numeric data for the charts where appropriate
  const processedData = data.slice(0, 20).map(row => {
    const newRow = { ...row };
    config.dataKeys.forEach(key => {
      const val = row[key];
      if (typeof val === 'string') {
        const parsed = parseFloat(val.replace(/[^0-9.-]+/g, ""));
        if (!isNaN(parsed)) newRow[key] = parsed;
      }
    });
    return newRow;
  });

  const renderChart = () => {
    switch (config.type) {
      case 'bar':
        return (
          <BarChart data={processedData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey={config.xAxis} />
            <YAxis />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Legend />
            {config.dataKeys.map((key, i) => (
              <Bar key={key} dataKey={key} fill={COLORS[i % COLORS.length]} radius={[4, 4, 0, 0]} />
            ))}
          </BarChart>
        );
      case 'line':
        return (
          <LineChart data={processedData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey={config.xAxis} />
            <YAxis />
            <Tooltip />
            <Legend />
            {config.dataKeys.map((key, i) => (
              <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} />
            ))}
          </LineChart>
        );
      case 'pie':
        return (
          <PieChart>
            <Pie
              data={processedData}
              dataKey={config.dataKeys[0]}
              nameKey={config.xAxis}
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {processedData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        );
      case 'scatter':
        return (
          <ScatterChart>
            <CartesianGrid />
            <XAxis type="number" dataKey={config.xAxis} name={config.xAxis} />
            <YAxis type="number" dataKey={config.yAxis} name={config.yAxis} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Scatter name={config.title} data={processedData} fill="#3b82f6" />
          </ScatterChart>
        );
      default:
        return <div>Unsupported chart type</div>;
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
      <h3 className="text-lg font-bold text-slate-800 mb-6 w-full text-center">{config.title}</h3>
      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
