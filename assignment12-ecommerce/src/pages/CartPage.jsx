import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectCartDetailedItems,
  selectCartTotals,
  FREE_SHIPPING_THRESHOLD
} from '../store/selectors';
import {
  updateQuantity,
  removeFromCart,
  clearCart,
  applyPromoCode,
  removePromoCode
} from '../store/cartSlice';
import { formatUsd } from './CatalogPage';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartDetailedItems);
  const totals = useSelector(selectCartTotals);
  const { promoCode, promoError } = useSelector((state) => state.cart);
  const isAuthenticated = useSelector((state) => Boolean(state.auth.user));

  const [promoInput, setPromoInput] = useState('');

  const handleApplyPromo = (e) => {
    e.preventDefault();
    dispatch(applyPromoCode(promoInput));
  };

  if (items.length === 0) {
    return (
      <div className="ec-state-card">
        <h3>Your shopping cart is empty</h3>
        <p>
          Browse live products from the Fake Store REST API and add items. Your cart is
          automatically persisted across browser refreshes.
        </p>
        <Link to="/" className="ec-btn primary">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="ec-page">
      <div className="ec-section-header">
        <div>
          <h1 className="ec-page-title">Shopping Cart</h1>
          <p className="ec-page-subtitle">
            Persisted across refreshes • Totals computed via memoized Redux selectors
          </p>
        </div>
        <button
          type="button"
          className="ec-btn secondary small"
          onClick={() => dispatch(clearCart())}
        >
          Clear Cart
        </button>
      </div>

      <div className="ec-cart-layout">
        <div className="ec-cart-items">
          {items.map((item) => (
            <article key={item.productId} className="ec-cart-row">
              <Link
                to={`/product/${item.productId}`}
                className="ec-cart-thumb"
              >
                <img src={item.image} alt={item.title} />
              </Link>

              <div className="ec-cart-item-info">
                <span className="ec-cat-tag">{item.category}</span>
                <Link
                  to={`/product/${item.productId}`}
                  className="ec-cart-item-title"
                >
                  {item.title}
                </Link>
                <span className="ec-muted-text">
                  {formatUsd(item.price)} each
                </span>
              </div>

              <div className="ec-cart-controls">
                <div className="ec-qty-stepper">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        updateQuantity({
                          productId: item.productId,
                          quantity: item.quantity - 1
                        })
                      )
                    }
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        updateQuantity({
                          productId: item.productId,
                          quantity: item.quantity + 1
                        })
                      )
                    }
                  >
                    +
                  </button>
                </div>

                <div className="ec-line-total">{formatUsd(item.lineTotal)}</div>

                <button
                  type="button"
                  className="ec-remove-btn"
                  onClick={() => dispatch(removeFromCart(item.productId))}
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>

        <aside className="ec-summary-card">
          <h3>Order Summary</h3>

          <form onSubmit={handleApplyPromo} className="ec-promo-form">
            <input
              type="text"
              className="ec-input"
              placeholder="Promo (SAVE10, REDUX15, WELCOME20)"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
            />
            <button type="submit" className="ec-btn secondary">
              Apply
            </button>
          </form>

          {promoError && <div className="ec-alert error">{promoError}</div>}

          {promoCode && (
            <div className="ec-promo-active">
              <span>Active code: <strong>{promoCode}</strong></span>
              <button
                type="button"
                onClick={() => dispatch(removePromoCode())}
              >
                Remove
              </button>
            </div>
          )}

          <div className="ec-summary-rows">
            <div className="ec-summary-line">
              <span>Subtotal</span>
              <strong>{formatUsd(totals.subtotal)}</strong>
            </div>

            <div className="ec-summary-line discount">
              <span>
                Discount {totals.discountLabel ? `(${totals.discountLabel})` : ''}
              </span>
              <strong>-{formatUsd(totals.discountAmount)}</strong>
            </div>

            <div className="ec-summary-line">
              <span>Estimated Tax ({Math.round(totals.taxRate * 100)}%)</span>
              <strong>{formatUsd(totals.taxAmount)}</strong>
            </div>

            <div className="ec-summary-line">
              <span>
                Shipping{' '}
                {totals.shippingFee === 0
                  ? `(Free on $${FREE_SHIPPING_THRESHOLD}+)`
                  : ''}
              </span>
              <strong>
                {totals.shippingFee === 0 ? 'FREE' : formatUsd(totals.shippingFee)}
              </strong>
            </div>

            <div className="ec-summary-total">
              <span>Final Price</span>
              <strong>{formatUsd(totals.finalPrice)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="ec-btn primary full"
            onClick={() => navigate('/checkout')}
          >
            {isAuthenticated
              ? 'Proceed to Checkout →'
              : 'Sign In & Proceed to Checkout →'}
          </button>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;
