import React from 'react';
import { Box, Card, CardContent, Typography, Stack, Avatar } from '@mui/material';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import { formatInr } from '../constants';

const KpiWidgets = ({ metrics }) => {
  const cards = [
    {
      title: 'Revenue',
      value: formatInr(metrics.totalRevenue),
      subtitle: 'Net revenue (excluding cancelled orders)',
      accent: '#10b981',
      icon: <CurrencyRupeeIcon />
    },
    {
      title: 'Sales',
      value: `${metrics.totalSalesUnits} units`,
      subtitle: 'Total product units sold across active orders',
      accent: '#38bdf8',
      icon: <TrendingUpIcon />
    },
    {
      title: 'Orders',
      value: String(metrics.totalOrders),
      subtitle: `${metrics.completedOrders} completed • ${metrics.cancelledOrders} cancelled`,
      accent: '#818cf8',
      icon: <ShoppingBagIcon />
    },
    {
      title: 'Customers',
      value: String(metrics.uniqueCustomers),
      subtitle: 'Unique customers in selected filter scope',
      accent: '#f59e0b',
      icon: <PeopleAltIcon />
    }
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          lg: 'repeat(4, 1fr)'
        },
        gap: 2.25
      }}
    >
      {cards.map((card) => (
        <Card key={card.title} elevation={0}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
              <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                {card.title}
              </Typography>
              <Avatar
                sx={{
                  width: 38,
                  height: 38,
                  bgcolor: `${card.accent}22`,
                  color: card.accent
                }}
              >
                {card.icon}
              </Avatar>
            </Stack>

            <Typography
              variant="h4"
              sx={{ color: '#f8fafc', fontSize: '1.75rem', mb: 0.75 }}
            >
              {card.value}
            </Typography>

            <Typography variant="caption" color="text.secondary">
              {card.subtitle}
            </Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default KpiWidgets;
