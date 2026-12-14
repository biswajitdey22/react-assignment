import React, { useMemo } from 'react';
import { Paper, Box, Typography, Chip, Stack } from '@mui/material';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { ORDER_STATUSES, STATUS_CONFIG, formatInr } from '../constants';

const DashboardCharts = ({ orders }) => {
  // 1. Revenue / Sales Trend -> Line Chart grouped chronologically by order date
  const trendData = useMemo(() => {
    const byDate = {};
    orders.forEach((ord) => {
      if (!ord.orderDate) return;
      if (!byDate[ord.orderDate]) {
        byDate[ord.orderDate] = {
          date: ord.orderDate,
          revenue: 0,
          salesUnits: 0
        };
      }
      if (ord.status !== 'Cancelled') {
        byDate[ord.orderDate].revenue += Number(ord.totalAmount || 0);
        byDate[ord.orderDate].salesUnits += Number(ord.quantity || 0);
      }
    });

    return Object.values(byDate)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((entry) => ({
        ...entry,
        revenue: Number(entry.revenue.toFixed(2))
      }));
  }, [orders]);

  // 2. Order Status -> Pie Chart
  const statusPieData = useMemo(() => {
    const counts = ORDER_STATUSES.map((st) => ({
      name: st,
      value: orders.filter((o) => o.status === st).length,
      color: STATUS_CONFIG[st].color
    })).filter((item) => item.value > 0);

    return counts;
  }, [orders]);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' },
        gap: 2.5
      }}
    >
      {/* Revenue / Sales Trend Line Chart */}
      <Paper elevation={0} sx={{ p: 2.75 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Box>
            <Typography variant="h6" fontSize="1.1rem">
              Revenue &amp; Sales Trend
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Chronological net revenue (₹) and units sold across active orders
            </Typography>
          </Box>
          <Chip label="Line Chart" size="small" color="primary" variant="outlined" />
        </Stack>

        {trendData.length === 0 ? (
          <Box
            sx={{
              height: 290,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px dashed rgba(255,255,255,0.14)',
              borderRadius: 2,
              p: 2,
              textAlign: 'center'
            }}
          >
            <Typography variant="body2" fontWeight={600} gutterBottom>
              No revenue or sales trend data yet
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Create orders to visualize daily revenue and sales volume trends.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ width: '100%', height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 18, left: 4, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: '#10b981', fontSize: 12 }}
                  width={65}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  allowDecimals={false}
                  tick={{ fill: '#38bdf8', fontSize: 12 }}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b0f19',
                    border: '1px solid rgba(255,255,255,0.16)',
                    borderRadius: 8
                  }}
                  formatter={(val, name) =>
                    name === 'Revenue (₹)' ? [formatInr(val), name] : [`${val} units`, name]
                  }
                />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (₹)"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="salesUnits"
                  name="Sales (Units)"
                  stroke="#38bdf8"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        )}
      </Paper>

      {/* Order Status Pie Chart */}
      <Paper elevation={0} sx={{ p: 2.75 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Box>
            <Typography variant="h6" fontSize="1.1rem">
              Order Status Breakdown
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Distribution across Completed, Processing, Pending &amp; Cancelled
            </Typography>
          </Box>
          <Chip label="Pie Chart" size="small" color="secondary" variant="outlined" />
        </Stack>

        {statusPieData.length === 0 ? (
          <Box
            sx={{
              height: 290,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px dashed rgba(255,255,255,0.14)',
              borderRadius: 2,
              p: 2,
              textAlign: 'center'
            }}
          >
            <Typography variant="body2" fontWeight={600} gutterBottom>
              No orders in current view
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Record orders to render status proportions.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ width: '100%', height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={94}
                  paddingAngle={3}
                >
                  {statusPieData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                      stroke="#0f172a"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b0f19',
                    border: '1px solid rgba(255,255,255,0.16)',
                    borderRadius: 8
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default DashboardCharts;
