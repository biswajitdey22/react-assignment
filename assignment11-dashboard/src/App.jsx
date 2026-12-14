import React, { useState, useEffect, useMemo } from 'react';
import {
  AppBar,
  Toolbar,
  Container,
  Box,
  Typography,
  Button,
  Chip,
  Stack,
  Snackbar,
  Alert
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import InsightsIcon from '@mui/icons-material/Insights';
import { INITIAL_ORDERS, ORDERS_STORAGE_KEY } from './constants';
import KpiWidgets from './components/KpiWidgets';
import FilterBar from './components/FilterBar';
import DashboardCharts from './components/DashboardCharts';
import RecentOrdersTable from './components/RecentOrdersTable';
import OrderFormDialog from './components/OrderFormDialog';

const App = () => {
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (!saved) return INITIAL_ORDERS;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  // Filters: Date Range, Category, Status
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Dialog & feedback state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch (e) {
      console.error('Failed to persist orders:', e);
    }
  }, [orders]);

  // Filtered Orders sorted newest first
  const filteredOrders = useMemo(() => {
    return orders
      .filter((ord) => {
        if (startDate && ord.orderDate < startDate) return false;
        if (endDate && ord.orderDate > endDate) return false;
        if (categoryFilter !== 'ALL' && ord.category !== categoryFilter) return false;
        if (statusFilter !== 'ALL' && ord.status !== statusFilter) return false;
        return true;
      })
      .sort((a, b) => b.orderDate.localeCompare(a.orderDate));
  }, [orders, startDate, endDate, categoryFilter, statusFilter]);

  // Computed KPI Metrics for Revenue, Sales, Orders, Customers
  const metrics = useMemo(() => {
    const activeOrders = filteredOrders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = activeOrders.reduce(
      (sum, o) => sum + Number(o.totalAmount || 0),
      0
    );
    const totalSalesUnits = activeOrders.reduce(
      (sum, o) => sum + Number(o.quantity || 0),
      0
    );
    const uniqueCustomerKeys = new Set(
      filteredOrders.map((o) =>
        (o.customerEmail || o.customerName || '').trim().toLowerCase()
      )
    );
    uniqueCustomerKeys.delete('');

    return {
      totalRevenue,
      totalSalesUnits,
      totalOrders: filteredOrders.length,
      uniqueCustomers: uniqueCustomerKeys.size,
      completedOrders: filteredOrders.filter((o) => o.status === 'Completed').length,
      cancelledOrders: filteredOrders.filter((o) => o.status === 'Cancelled').length
    };
  }, [filteredOrders]);

  const handleSaveOrder = (orderPayload, isEdit) => {
    if (isEdit) {
      setOrders((prev) =>
        prev.map((item) => (item.id === orderPayload.id ? orderPayload : item))
      );
      setSnackbar({
        open: true,
        message: `Updated order ${orderPayload.id}`,
        severity: 'info'
      });
    } else {
      setOrders((prev) => [orderPayload, ...prev]);
      setSnackbar({
        open: true,
        message: `Recorded order ${orderPayload.id} for ${orderPayload.customerName}`,
        severity: 'success'
      });
    }
    setDialogOpen(false);
    setEditingOrder(null);
  };

  const handleStatusChange = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((item) =>
        item.id === orderId ? { ...item, status: nextStatus } : item
      )
    );
    setSnackbar({
      open: true,
      message: `Order ${orderId} marked as ${nextStatus}`,
      severity: 'info'
    });
  };

  const handleDeleteOrder = (order) => {
    if (!window.confirm(`Delete order ${order.id} (${order.customerName})?`)) return;
    setOrders((prev) => prev.filter((item) => item.id !== order.id));
    setSnackbar({
      open: true,
      message: `Deleted order ${order.id}`,
      severity: 'warning'
    });
  };

  const handleResetFilters = () => {
    setStartDate('');
    setEndDate('');
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background:
          'radial-gradient(ellipse 60% 35% at 15% 0%, rgba(56,189,248,0.11) 0%, transparent 70%), radial-gradient(ellipse 50% 35% at 85% 15%, rgba(129,140,248,0.1) 0%, transparent 65%), #080b12'
      }}
    >
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'rgba(11, 15, 25, 0.88)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255,255,255,0.08)'
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ py: 0.75, justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <InsightsIcon color="primary" />
              <Typography
                variant="h6"
                sx={{
                  background: 'linear-gradient(135deg, #38bdf8 0%, #818cf8 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontWeight: 800
                }}
              >
                OrderPulse OMS
              </Typography>
              <Chip
                label="Assignment 11 • Material UI & Recharts"
                size="small"
                variant="outlined"
                sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
              />
            </Stack>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setEditingOrder(null);
                setDialogOpen(true);
              }}
              sx={{ fontWeight: 700 }}
            >
              New Order
            </Button>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3.5, flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Filter Controls: Date Range, Category, Status */}
        <FilterBar
          startDate={startDate}
          endDate={endDate}
          category={categoryFilter}
          status={statusFilter}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onCategoryChange={setCategoryFilter}
          onStatusChange={setStatusFilter}
          onReset={handleResetFilters}
        />

        {/* 4 Summary Widgets: Revenue, Sales, Orders, Customers */}
        <KpiWidgets metrics={metrics} />

        {/* Graphical Analytics: Revenue/Sales Trend Line Chart & Order Status Pie Chart */}
        <DashboardCharts orders={filteredOrders} />

        {/* 5th Widget: Recent Orders Table with Colored Status Indicators */}
        <RecentOrdersTable
          orders={filteredOrders}
          totalOrdersCount={orders.length}
          onAddOrderClick={() => {
            setEditingOrder(null);
            setDialogOpen(true);
          }}
          onEditOrder={(order) => {
            setEditingOrder(order);
            setDialogOpen(true);
          }}
          onDeleteOrder={handleDeleteOrder}
          onStatusChange={handleStatusChange}
        />
      </Container>

      <Box
        component="footer"
        sx={{
          py: 2,
          px: 3,
          borderTop: '1px solid rgba(255,255,255,0.08)',
          bgcolor: 'rgba(11,15,25,0.65)'
        }}
      >
        <Container maxWidth="xl">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            spacing={1}
          >
            <Typography variant="caption" color="text.secondary">
              OrderPulse Analytics Dashboard • Assignment 11
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Built with Material UI &amp; Recharts • Persisted via localStorage
            </Typography>
          </Stack>
        </Container>
      </Box>

      <OrderFormDialog
        open={dialogOpen}
        initialOrder={editingOrder}
        onClose={() => {
          setDialogOpen(false);
          setEditingOrder(null);
        }}
        onSave={handleSaveOrder}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3200}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default App;
