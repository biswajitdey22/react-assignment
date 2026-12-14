import React from 'react';
import {
  Paper,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Select,
  MenuItem,
  Stack,
  Button,
  Tooltip
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import { ORDER_STATUSES, STATUS_CONFIG, formatInr } from '../constants';

export const StatusIndicatorBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.85,
        px: 1.25,
        py: 0.45,
        borderRadius: 99,
        bgcolor: cfg.bgColor,
        border: `1px solid ${cfg.borderColor}`,
        color: cfg.color,
        fontSize: '0.76rem',
        fontWeight: 700,
        whiteSpace: 'nowrap'
      }}
    >
      <Box
        component="span"
        sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          bgcolor: cfg.color,
          boxShadow: `0 0 8px ${cfg.color}`
        }}
      />
      {cfg.label}
    </Box>
  );
};

const RecentOrdersTable = ({
  orders,
  totalOrdersCount,
  onAddOrderClick,
  onEditOrder,
  onDeleteOrder,
  onStatusChange
}) => {
  return (
    <Paper elevation={0} sx={{ p: 2.75 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1.5}
        mb={2.25}
      >
        <Box>
          <Typography variant="h6" fontSize="1.15rem">
            Recent Orders
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Showing {orders.length} of {totalOrdersCount} recorded order(s) with colored
            lifecycle status indicators
          </Typography>
        </Box>

        {/* Legend of Colored Status Indicators */}
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {ORDER_STATUSES.map((st) => (
            <StatusIndicatorBadge key={st} status={st} />
          ))}
        </Stack>
      </Stack>

      {totalOrdersCount === 0 ? (
        <Box
          sx={{
            py: 6,
            px: 2,
            textAlign: 'center',
            border: '1px dashed rgba(255,255,255,0.16)',
            borderRadius: 2
          }}
        >
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            No orders recorded in the system yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Add real customer orders to populate revenue, sales units, customer KPIs, and
            live analytics charts.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onAddOrderClick}
          >
            Create First Order
          </Button>
        </Box>
      ) : orders.length === 0 ? (
        <Box
          sx={{
            py: 5,
            px: 2,
            textAlign: 'center',
            border: '1px dashed rgba(255,255,255,0.14)',
            borderRadius: 2
          }}
        >
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            No orders match your active filters
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Adjust the Date Range, Category, or Order Status filter above.
          </Typography>
        </Box>
      ) : (
        <TableContainer>
          <Table size="medium">
            <TableHead>
              <TableRow>
                <TableCell>Order ID</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Product &amp; Category</TableCell>
                <TableCell align="right">Units</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell>Status Indicator</TableCell>
                <TableCell>Update State</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem' }}>
                    {order.id}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{order.orderDate}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {order.customerName}
                    </Typography>
                    {order.customerEmail && (
                      <Typography variant="caption" color="text.secondary">
                        {order.customerEmail}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {order.productName}
                    </Typography>
                    <Typography variant="caption" color="primary.main">
                      {order.category}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">{order.quantity}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    {formatInr(order.totalAmount)}
                  </TableCell>
                  <TableCell>
                    <StatusIndicatorBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                    <Select
                      size="small"
                      value={order.status}
                      onChange={(e) => onStatusChange(order.id, e.target.value)}
                      sx={{ fontSize: '0.8rem', minWidth: 130 }}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <MenuItem key={st} value={st}>
                          {st}
                        </MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      <Tooltip title="Edit order">
                        <IconButton size="small" onClick={() => onEditOrder(order)}>
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete order">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => onDeleteOrder(order)}
                        >
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Paper>
  );
};

export default RecentOrdersTable;
