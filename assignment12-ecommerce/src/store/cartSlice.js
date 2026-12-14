import { createSlice } from '@reduxjs/toolkit';

export const PROMO_CODES = {
  SAVE10: { code: 'SAVE10', rate: 0.1, label: '10% Storewide Discount' },
  REDUX15: { code: 'REDUX15', rate: 0.15, label: '15% Redux Toolkit Promo' },
  WELCOME20: { code: 'WELCOME20', rate: 0.2, label: '20% New Member Offer' }
};

export const INITIAL_CART_STATE = {
  items: [], // [{ productId, quantity, snapshot: { id, title, price, image, category } }]
  promoCode: null,
  promoError: null
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: INITIAL_CART_STATE,
  reducers: {
    addToCart: (state, action) => {
      const { product, quantity = 1 } = action.payload;
      const qtyToAdd = Math.max(1, Number(quantity) || 1);
      const existing = state.items.find((item) => item.productId === product.id);

      if (existing) {
        existing.quantity += qtyToAdd;
        existing.snapshot = {
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          category: product.category
        };
      } else {
        state.items.push({
          productId: product.id,
          quantity: qtyToAdd,
          snapshot: {
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            category: product.category
          }
        });
      }
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const parsed = Number(quantity);
      if (Number.isNaN(parsed)) return;
      if (parsed <= 0) {
        state.items = state.items.filter((item) => item.productId !== productId);
        return;
      }
      const existing = state.items.find((item) => item.productId === productId);
      if (existing) {
        existing.quantity = parsed;
      }
    },
    removeFromCart: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter((item) => item.productId !== productId);
    },
    clearCart: (state) => {
      state.items = [];
      state.promoCode = null;
      state.promoError = null;
    },
    applyPromoCode: (state, action) => {
      const normalized = String(action.payload || '')
        .trim()
        .toUpperCase();
      if (!normalized) {
        state.promoError = 'Please enter a promo code.';
        return;
      }
      if (PROMO_CODES[normalized]) {
        state.promoCode = normalized;
        state.promoError = null;
      } else {
        state.promoError = `Invalid promo code "${normalized}". Try SAVE10, REDUX15, or WELCOME20.`;
      }
    },
    removePromoCode: (state) => {
      state.promoCode = null;
      state.promoError = null;
    }
  }
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  applyPromoCode,
  removePromoCode
} = cartSlice.actions;

export default cartSlice.reducer;
