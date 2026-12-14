import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Button,
  Box,
  Alert,
  Typography
} from '@mui/material';
import { ORDER_CATEGORIES, ORDER_STATUSES, formatInr } from '../constants';

const getTodayIso = () => new Date().toISOString().split('T')[0];

const OrderFormDialog = ({ open, initialOrder, onClose, onSave }) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState(ORDER_CATEGORIES[0]);
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('');
  const [orderDate, setOrderDate] = useState(getTodayIso());
  const [status, setStatus] = useState('Pending');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialOrder) {
      setCustomerName(initialOrder.customerName || '');
      setCustomerEmail(initialOrder.customerEmail || '');
      setProductName(initialOrder.productName || '');
      setCategory(initialOrder.category || ORDER_CATEGORIES[0]);
      setQuantity(String(initialOrder.quantity || 1));
      setUnitPrice(String(initialOrder.unitPrice || ''));
      setOrderDate(initialOrder.orderDate || getTodayIso());
      setStatus(initialOrder.status || 'Pending');
      setError('');
    } else {
      setCustomerName('');
      setCustomerEmail('');
      setProductName('');
      setCategory(ORDER_CATEGORIES[0]);
      setQuantity('1');
      setUnitPrice('');
      setOrderDate(getTodayIso());
      setStatus('Pending');
      setError('');
    }
  }, [initialOrder, open]);

  const parsedQty = parseInt(quantity, 10) || 0;
  const parsedPrice = parseFloat(unitPrice) || 0;
  const computedTotal = parsedQty > 0 && parsedPrice > 0 ? parsedQty * parsedPrice : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Customer name is required.');
      return;
    }
    if (!productName.trim()) {
      setError('Product / item name is required.');
      return;
    }
    if (parsedQty <= 0) {
      setError('Quantity must be at least 1.');
      return;
    }
    if (parsedPrice <= 0) {
      setError('Unit price must be greater than zero.');
      return;
    }
    if (!orderDate) {
      setError('Order date is required.');
      return;
    }

    const orderPayload = {
      id: initialOrder
        ? initialOrder.id
        : `ORD-${Date.now().toString().slice(-5)}`,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      productName: productName.trim(),
      category,
      quantity: parsedQty,
      unitPrice: Number(parsedPrice.toFixed(2)),
      totalAmount: Number((parsedQty * parsedPrice).toFixed(2)),
      orderDate,
      status,
      createdAt: initialOrder?.createdAt || new Date().toISOString()
    };

    onSave(orderPayload, Boolean(initialOrder));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>
        {initialOrder ? `Edit Order (${initialOrder.id})` : 'Create New Order'}
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2
            }}
          >
            <TextField
              label="Customer Name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="Customer Email"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              fullWidth
            />

            <TextField
              label="Product / Item Name *"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              sx={{ gridColumn: { xs: 'auto', sm: '1 / -1' } }}
              fullWidth
              required
            />

            <TextField
              select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              fullWidth
            >
              {ORDER_CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Order Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              fullWidth
            >
              {ORDER_STATUSES.map((st) => (
                <MenuItem key={st} value={st}>
                  {st}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Quantity (Units) *"
              type="number"
              inputProps={{ min: 1, step: 1 }}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="Unit Price (₹) *"
              type="number"
              inputProps={{ min: 0.01, step: 0.01 }}
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="Order Date *"
              type="date"
              value={orderDate}
              onChange={(e) => setOrderDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
              required
            />

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                px: 2,
                py: 1,
                borderRadius: 2,
                bgcolor: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.25)'
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Calculated Order Total
              </Typography>
              <Typography variant="h6" color="success.main">
                {formatInr(computedTotal)}
              </Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained">
            {initialOrder ? 'Update Order' : 'Save Order'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default OrderFormDialog;
