import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { formatUsd } from './CatalogPage';

const OrdersHistoryPage = () => {
  const orders = useSelector((state) => state.orders.list);
  const user = useSelector((state) => state.auth.user);

  return (
    <div className="ec-page">
      <div className="ec-section-header">
        <div>
          <h1 className="ec-page-title">Order History</h1>
          <p className="ec-page-subtitle">
            Protected View • Confirmed orders for <strong>@{user?.username}</strong>
          </p>
        </div>
        <Link to="/" className="ec-btn secondary small">
          + New Order
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="ec-state-card">
          <h3>No orders placed yet</h3>
          <p>
            Complete a checkout from your cart to view confirmed orders and receipts
            here.
          </p>
          <Link to="/" className="ec-btn primary">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="ec-orders-list">
          {orders.map((order) => (
            <article key={order.id} className="ec-order-card">
              <div className="ec-order-head">
                <div>
                  <span className="ec-order-id">{order.id}</span>
                  <span className="ec-muted-text">
                    {' '}
                    • {new Date(order.placedAt).toLocaleString()}
                  </span>
                </div>
                <div className="ec-order-right">
                  <span className="ec-success-badge">{order.status}</span>
                  <strong className="ec-price">
                    {formatUsd(order.pricing.finalPrice)}
                  </strong>
                </div>
              </div>

              <div className="ec-order-items">
                {order.items.map((item) => (
                  <div key={item.productId} className="ec-order-line">
                    <img src={item.image} alt={item.title} />
                    <span>
                      {item.quantity} × {item.title}
                    </span>
                    <strong>{formatUsd(item.lineTotal)}</strong>
                  </div>
                ))}
              </div>

              <div className="ec-order-foot">
                <span className="ec-muted-text">
                  Ship to: {order.shipping.fullName}, {order.shipping.city} •{' '}
                  {order.paymentMethod}
                </span>
                <Link
                  to={`/order-confirmation/${order.id}`}
                  className="ec-btn secondary small"
                >
                  View Receipt
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersHistoryPage;
