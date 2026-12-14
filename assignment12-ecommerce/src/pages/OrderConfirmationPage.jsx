import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { formatUsd } from './CatalogPage';

const OrderConfirmationPage = () => {
  const { orderId } = useParams();
  const order = useSelector((state) =>
    state.orders.list.find((item) => item.id === orderId)
  );

  if (!order) {
    return (
      <div className="ec-state-card">
        <h3>Order receipt not found</h3>
        <Link to="/orders" className="ec-btn secondary">
          View Order History
        </Link>
      </div>
    );
  }

  return (
    <div className="ec-page">
      <section className="ec-receipt-card">
        <span className="ec-success-badge">Order Confirmed</span>
        <h1 className="ec-page-title">Thank you, {order.shipping.fullName}!</h1>
        <p className="ec-page-subtitle">
          Order ID <strong>{order.id}</strong> placed on{' '}
          {new Date(order.placedAt).toLocaleString()}
        </p>

        <div className="ec-receipt-meta">
          <div>
            <strong>Shipping Address</strong>
            <p>
              {order.shipping.address}, {order.shipping.city}{' '}
              {order.shipping.postalCode}
            </p>
          </div>
          <div>
            <strong>Payment Method</strong>
            <p>{order.paymentMethod}</p>
          </div>
        </div>

        <div className="ec-receipt-items">
          {order.items.map((item) => (
            <div key={item.productId} className="ec-receipt-row">
              <span>
                {item.quantity} × {item.title}
              </span>
              <strong>{formatUsd(item.lineTotal)}</strong>
            </div>
          ))}
        </div>

        <div className="ec-summary-rows">
          <div className="ec-summary-line">
            <span>Subtotal</span>
            <strong>{formatUsd(order.pricing.subtotal)}</strong>
          </div>
          <div className="ec-summary-line discount">
            <span>Discount</span>
            <strong>-{formatUsd(order.pricing.discountAmount)}</strong>
          </div>
          <div className="ec-summary-line">
            <span>Tax</span>
            <strong>{formatUsd(order.pricing.taxAmount)}</strong>
          </div>
          <div className="ec-summary-line">
            <span>Shipping</span>
            <strong>
              {order.pricing.shippingFee === 0
                ? 'FREE'
                : formatUsd(order.pricing.shippingFee)}
            </strong>
          </div>
          <div className="ec-summary-total">
            <span>Final Amount Paid</span>
            <strong>{formatUsd(order.pricing.finalPrice)}</strong>
          </div>
        </div>

        <div className="ec-receipt-actions">
          <Link to="/orders" className="ec-btn secondary">
            View Full Order History
          </Link>
          <Link to="/" className="ec-btn primary">
            Continue Shopping
          </Link>
        </div>
      </section>
    </div>
  );
};

export default OrderConfirmationPage;
