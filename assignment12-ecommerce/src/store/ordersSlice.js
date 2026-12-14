import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { clearCart } from './cartSlice';

export const INITIAL_ORDERS_STATE = {
  list: [], // Starts empty - zero fake order history
  checkoutStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  checkoutError: null,
  lastConfirmedOrderId: null
};

export const submitCheckoutOrderAsync = createAsyncThunk(
  'orders/submitCheckoutOrderAsync',
  async (checkoutPayload, { dispatch, getState, rejectWithValue }) => {
    const { shipping, paymentMethod, items, totals } = checkoutPayload;

    await new Promise((resolve) => setTimeout(resolve, 450));

    if (!items || items.length === 0) {
      return rejectWithValue('Cannot place an order with an empty cart.');
    }
    if (!shipping?.fullName?.trim() || !shipping?.address?.trim() || !shipping?.city?.trim()) {
      return rejectWithValue('Please complete all required shipping address fields.');
    }

    const state = getState();
    const customerUsername = state.auth?.user?.username || shipping.fullName.trim();

    const confirmedOrder = {
      id: `NVM-${Date.now().toString().slice(-6)}`,
      placedAt: new Date().toISOString(),
      customer: customerUsername,
      shipping: {
        fullName: shipping.fullName.trim(),
        email: (shipping.email || '').trim(),
        phone: (shipping.phone || '').trim(),
        address: shipping.address.trim(),
        city: shipping.city.trim(),
        postalCode: (shipping.postalCode || '').trim()
      },
      paymentMethod: paymentMethod || 'Card',
      items: items.map((item) => ({
        productId: item.productId,
        title: item.title,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
        lineTotal: Number((item.price * item.quantity).toFixed(2))
      })),
      pricing: {
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        discountLabel: totals.discountLabel,
        taxAmount: totals.taxAmount,
        shippingFee: totals.shippingFee,
        finalPrice: totals.finalPrice
      },
      status: 'Confirmed'
    };

    dispatch(clearCart());
    return confirmedOrder;
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: INITIAL_ORDERS_STATE,
  reducers: {
    resetCheckoutState: (state) => {
      state.checkoutStatus = 'idle';
      state.checkoutError = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitCheckoutOrderAsync.pending, (state) => {
        state.checkoutStatus = 'loading';
        state.checkoutError = null;
      })
      .addCase(submitCheckoutOrderAsync.fulfilled, (state, action) => {
        state.checkoutStatus = 'succeeded';
        state.list.unshift(action.payload);
        state.lastConfirmedOrderId = action.payload.id;
        state.checkoutError = null;
      })
      .addCase(submitCheckoutOrderAsync.rejected, (state, action) => {
        state.checkoutStatus = 'failed';
        state.checkoutError =
          action.payload || action.error?.message || 'Checkout failed.';
      });
  }
});

export const { resetCheckoutState } = ordersSlice.actions;
export default ordersSlice.reducer;
