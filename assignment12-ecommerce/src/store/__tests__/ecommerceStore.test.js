import { describe, it, expect, vi, afterEach } from 'vitest';
import { createAppStore } from '../store';
import {
  fetchProducts,
  selectAllProducts,
  selectProductById
} from '../productsSlice';
import {
  addToCart,
  updateQuantity,
  removeFromCart,
  applyPromoCode
} from '../cartSlice';
import {
  setSelectedCategory,
  setSearchQuery,
  setSortBy
} from '../preferencesSlice';
import { loginUserAsync, logout } from '../authSlice';
import { submitCheckoutOrderAsync } from '../ordersSlice';
import {
  selectFilteredProducts,
  selectCartTotals,
  selectCartItemCount
} from '../selectors';

const sampleApiResponse = [
  {
    id: 101,
    title: 'Wireless Mechanical Keyboard',
    price: 120,
    description: 'Compact tactile keyboard',
    category: 'electronics',
    image: 'https://fakestoreapi.com/img/kb.png',
    rating: { rate: 4.7, count: 85 }
  },
  {
    id: 102,
    title: 'Cotton Crewneck Sweater',
    price: 40,
    description: 'Breathable everyday pullover',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/sw.png',
    rating: { rate: 4.1, count: 42 }
  }
];

describe('Assignment 12 Redux Toolkit Store, Selectors, Middleware & Async Flows', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes fetched products via createEntityAdapter and handles async thunk states', async () => {
    const store = createAppStore({ enableConsoleLogging: false });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => sampleApiResponse
    });

    const promise = store.dispatch(fetchProducts());
    expect(store.getState().products.status).toBe('loading');

    await promise;
    const state = store.getState();
    expect(state.products.status).toBe('succeeded');
    expect(selectAllProducts(state)).toHaveLength(2);
    expect(selectProductById(state, 101)?.title).toBe(
      'Wireless Mechanical Keyboard'
    );
  });

  it('handles rejected fetchProducts async thunk properly', async () => {
    const store = createAppStore({ enableConsoleLogging: false });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 503
    });

    await store.dispatch(fetchProducts());
    expect(store.getState().products.status).toBe('failed');
    expect(store.getState().products.error).toContain('503');
  });

  it('filters and sorts products accurately using memoized selectFilteredProducts', async () => {
    const store = createAppStore({ enableConsoleLogging: false });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => sampleApiResponse
    });
    await store.dispatch(fetchProducts());

    store.dispatch(setSelectedCategory('electronics'));
    expect(selectFilteredProducts(store.getState())).toHaveLength(1);

    store.dispatch(setSelectedCategory('ALL'));
    store.dispatch(setSortBy('price-asc'));
    const sorted = selectFilteredProducts(store.getState());
    expect(sorted[0].id).toBe(102);

    store.dispatch(setSearchQuery('keyboard'));
    expect(selectFilteredProducts(store.getState())).toHaveLength(1);
  });

  it('manages cart actions and calculates subtotal, promo discount, tax, and final price via memoized selectors', () => {
    const store = createAppStore({ enableConsoleLogging: false });
    const [keyboard, sweater] = sampleApiResponse;

    store.dispatch(addToCart({ product: keyboard, quantity: 1 })); // $120
    store.dispatch(addToCart({ product: sweater, quantity: 2 })); // $80 => subtotal $200

    expect(selectCartItemCount(store.getState())).toBe(3);

    store.dispatch(applyPromoCode('SAVE10')); // 10% off $200 => $20 discount, taxable $180
    const totals = selectCartTotals(store.getState());

    expect(totals.subtotal).toBe(200);
    expect(totals.discountAmount).toBe(20);
    expect(totals.taxableAmount).toBe(180);
    expect(totals.taxAmount).toBe(14.4); // 8% of 180
    expect(totals.shippingFee).toBe(0); // Free over $100
    expect(totals.finalPrice).toBe(194.4);

    store.dispatch(updateQuantity({ productId: 102, quantity: 1 }));
    expect(selectCartItemCount(store.getState())).toBe(2);

    store.dispatch(removeFromCart(101));
    expect(selectCartItemCount(store.getState())).toBe(1);
  });

  it('runs async authentication, checkout order workflow, and custom middleware telemetry', async () => {
    const store = createAppStore({ enableConsoleLogging: false });
    const [keyboard] = sampleApiResponse;

    await store.dispatch(
      loginUserAsync({ username: 'biswajit', password: 'securepassword' })
    );
    expect(store.getState().auth.user?.username).toBe('biswajit');
    expect(store.getState().auth.token).toBeTruthy();

    store.dispatch(addToCart({ product: keyboard, quantity: 1 }));
    const totals = selectCartTotals(store.getState());

    await store.dispatch(
      submitCheckoutOrderAsync({
        shipping: {
          fullName: 'Biswajit Dey',
          address: 'Salt Lake Sector V',
          city: 'Kolkata'
        },
        paymentMethod: 'UPI / Instant Pay',
        items: [
          {
            productId: keyboard.id,
            title: keyboard.title,
            price: keyboard.price,
            image: keyboard.image,
            quantity: 1
          }
        ],
        totals
      })
    );

    expect(store.getState().orders.list).toHaveLength(1);
    expect(store.getState().cart.items).toHaveLength(0);
    // Custom middleware recorded dispatched actions
    expect(store.getState().telemetry.events.length).toBeGreaterThan(0);

    store.dispatch(logout());
    expect(store.getState().auth.user).toBeNull();
  });
});
