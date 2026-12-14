import { createSelector } from '@reduxjs/toolkit';
import { selectAllProducts, selectProductEntities } from './productsSlice';
import { PROMO_CODES } from './cartSlice';

export const TAX_RATE = 0.08; // 8% sales tax
export const FREE_SHIPPING_THRESHOLD = 100;
export const STANDARD_SHIPPING_FEE = 9.99;

const selectPreferencesState = (state) => state.preferences;
const selectCartState = (state) => state.cart;

/**
 * Memoized Selector: Filters and sorts normalized product entities
 */
export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectPreferencesState],
  (allProducts, prefs) => {
    const query = (prefs.searchQuery || '').trim().toLowerCase();
    const category = prefs.selectedCategory || 'ALL';
    const minRating = Number(prefs.minRating) || 0;

    const filtered = allProducts.filter((product) => {
      const matchesCategory = category === 'ALL' || product.category === category;
      const matchesRating = (product.rating?.rate || 0) >= minRating;
      const matchesQuery =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      return matchesCategory && matchesRating && matchesQuery;
    });

    const sorted = [...filtered];
    switch (prefs.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        sorted.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
        break;
      case 'title-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        break;
    }

    return sorted;
  }
);

/**
 * Memoized Selector: Enriches cart items using normalized product entities
 */
export const selectCartDetailedItems = createSelector(
  [selectCartState, selectProductEntities],
  (cart, productEntities) => {
    return cart.items.map((entry) => {
      const liveEntity = productEntities[entry.productId];
      const source = liveEntity || entry.snapshot || {};
      const unitPrice = Number(source.price || 0);
      return {
        productId: entry.productId,
        quantity: entry.quantity,
        title: source.title || `Product #${entry.productId}`,
        price: unitPrice,
        image: source.image || '',
        category: source.category || '',
        lineTotal: Number((unitPrice * entry.quantity).toFixed(2))
      };
    });
  }
);

/**
 * Memoized Selector: Calculates total quantity badge
 */
export const selectCartItemCount = createSelector([selectCartState], (cart) =>
  cart.items.reduce((sum, item) => sum + item.quantity, 0)
);

/**
 * Memoized Selector: Calculates subtotal, discount, tax, shipping, and final price
 */
export const selectCartTotals = createSelector(
  [selectCartDetailedItems, (state) => state.cart.promoCode],
  (detailedItems, promoCode) => {
    const subtotalRaw = detailedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const subtotal = Number(subtotalRaw.toFixed(2));

    let discountRate = 0;
    let discountLabel = null;

    if (promoCode && PROMO_CODES[promoCode]) {
      discountRate = PROMO_CODES[promoCode].rate;
      discountLabel = `${promoCode} (${Math.round(discountRate * 100)}% off)`;
    } else if (subtotal >= 250) {
      discountRate = 0.05;
      discountLabel = 'Orders $250+ Tier Discount (5% off)';
    }

    const discountAmount = Number((subtotal * discountRate).toFixed(2));
    const taxableAmount = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));
    const taxAmount = Number((taxableAmount * TAX_RATE).toFixed(2));
    const shippingFee =
      subtotal === 0 || taxableAmount >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;
    const finalPrice = Number((taxableAmount + taxAmount + shippingFee).toFixed(2));

    return {
      subtotal,
      discountRate,
      discountAmount,
      discountLabel,
      taxableAmount,
      taxRate: TAX_RATE,
      taxAmount,
      shippingFee,
      finalPrice
    };
  }
);
