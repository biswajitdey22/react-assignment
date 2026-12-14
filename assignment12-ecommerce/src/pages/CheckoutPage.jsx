import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectCartDetailedItems,
  selectCartTotals
} from '../store/selectors';
import { submitCheckoutOrderAsync } from '../store/ordersSlice';
import { formatUsd } from './CatalogPage';

const CheckoutPage = ({ onNotify }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartDetailedItems);
  const totals = useSelector(selectCartTotals);
  const user = useSelector((state) => state.auth.user);
  const { checkoutStatus, checkoutError } = useSelector((state) => state.orders);

  const [fullName, setFullName] = useState(user?.username || '');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Credit / Debit Card');

  if (items.length === 0) {
    return (
      <div className="ec-state-card">
        <h3>No items ready for checkout</h3>
        <p>Add products to your cart before starting checkout.</p>
        <Link to="/" className="ec-btn primary">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    const actionResult = await dispatch(
      submitCheckoutOrderAsync({
        shipping: { fullName, email, phone, address, city, postalCode },
        paymentMethod,
        items,
        totals
      })
    );

    if (submitCheckoutOrderAsync.fulfilled.match(actionResult)) {
      const order = actionResult.payload;
      onNotify(`Order ${order.id} confirmed!`);
      navigate(`/order-confirmation/${order.id}`, { replace: true });
    }
  };

  return (
    <div className="ec-page">
      <h1 className="ec-page-title">Secure Checkout Workflow</h1>
      <p className="ec-page-subtitle">
        Protected View • Logged in as <strong>@{user?.username}</strong>
      </p>

      <div className="ec-cart-layout">
        <form onSubmit={handlePlaceOrder} className="ec-checkout-form">
          {checkoutError && <div className="ec-alert error">{checkoutError}</div>}

          <h3>1. Shipping Details</h3>
          <div className="ec-grid-2">
            <div className="ec-field">
              <label htmlFor="co-name">Full Name *</label>
              <input
                id="co-name"
                type="text"
                className="ec-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="ec-field">
              <label htmlFor="co-email">Email</label>
              <input
                id="co-email"
                type="email"
                className="ec-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="ec-field">
              <label htmlFor="co-phone">Phone Number</label>
              <input
                id="co-phone"
                type="tel"
                className="ec-input"
                placeholder="+91 ..."
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="ec-field">
              <label htmlFor="co-city">City *</label>
              <input
                id="co-city"
                type="text"
                className="ec-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="ec-grid-2">
            <div className="ec-field">
              <label htmlFor="co-address">Street Address *</label>
              <input
                id="co-address"
                type="text"
                className="ec-input"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div className="ec-field">
              <label htmlFor="co-zip">Postal / PIN Code</label>
              <input
                id="co-zip"
                type="text"
                className="ec-input"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
            </div>
          </div>

          <h3>2. Payment Method</h3>
          <div className="ec-payment-options">
            {['Credit / Debit Card', 'UPI / Instant Pay', 'Cash on Delivery'].map(
              (method) => (
                <label
                  key={method}
                  className={`ec-radio-card ${
                    paymentMethod === method ? 'active' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                  />
                  <span>{method}</span>
                </label>
              )
            )}
          </div>

          <button
            type="submit"
            className="ec-btn primary full"
            disabled={checkoutStatus === 'loading'}
          >
            {checkoutStatus === 'loading'
              ? 'Processing Order via Async Thunk...'
              : `Confirm & Pay ${formatUsd(totals.finalPrice)}`}
          </button>
        </form>

        <aside className="ec-summary-card">
          <h3>Review Items ({items.length})</h3>
          <div className="ec-mini-list">
            {items.map((item) => (
              <div key={item.productId} className="ec-mini-item">
                <span>
                  {item.quantity} × {item.title.slice(0, 26)}...
                </span>
                <strong>{formatUsd(item.lineTotal)}</strong>
              </div>
            ))}
          </div>

          <div className="ec-summary-rows">
            <div className="ec-summary-line">
              <span>Subtotal</span>
              <strong>{formatUsd(totals.subtotal)}</strong>
            </div>
            <div className="ec-summary-line discount">
              <span>Discount</span>
              <strong>-{formatUsd(totals.discountAmount)}</strong>
            </div>
            <div className="ec-summary-line">
              <span>Tax (8%)</span>
              <strong>{formatUsd(totals.taxAmount)}</strong>
            </div>
            <div className="ec-summary-line">
              <span>Shipping</span>
              <strong>
                {totals.shippingFee === 0 ? 'FREE' : formatUsd(totals.shippingFee)}
              </strong>
            </div>
            <div className="ec-summary-total">
              <span>Total Payable</span>
              <strong>{formatUsd(totals.finalPrice)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CheckoutPage;
