import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchProductById,
  selectProductById
} from '../store/productsSlice';
import { addToCart } from '../store/cartSlice';
import { formatUsd } from './CatalogPage';

const ProductDetailsPage = ({ onNotify }) => {
  const { id } = useParams();
  const numericId = Number(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const product = useSelector((state) => selectProductById(state, numericId));
  const { detailStatus, detailError } = useSelector((state) => state.products);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product && !Number.isNaN(numericId)) {
      dispatch(fetchProductById(numericId));
    }
  }, [product, numericId, dispatch]);

  if (!product && detailStatus === 'loading') {
    return (
      <div className="ec-state-card" role="status">
        <div className="ec-spinner" />
        <h3>Loading product #{id} details...</h3>
      </div>
    );
  }

  if (!product && detailStatus === 'failed') {
    return (
      <div className="ec-state-card error" role="alert">
        <h3>Unable to load product</h3>
        <p>{detailError || 'Requested product was not found.'}</p>
        <Link to="/" className="ec-btn secondary">
          ← Back to Catalog
        </Link>
      </div>
    );
  }

  if (!product) return null;

  const handleAddToCart = () => {
    dispatch(addToCart({ product, quantity }));
    onNotify(`Added ${quantity} × "${product.title.slice(0, 28)}..." to cart`);
  };

  return (
    <div className="ec-page">
      <div className="ec-breadcrumb">
        <Link to="/" className="ec-back-link">
          ← Back to Catalog
        </Link>
      </div>

      <section className="ec-detail-panel">
        <div className="ec-detail-image-box">
          <img src={product.image} alt={product.title} />
        </div>

        <div className="ec-detail-info">
          <span className="ec-cat-tag large">{product.category}</span>
          <h1 className="ec-detail-title">{product.title}</h1>

          {product.rating && (
            <div className="ec-detail-rating">
              <span className="ec-stars">★ {product.rating.rate} / 5.0</span>
              <span className="ec-muted-text">
                Based on {product.rating.count} verified reviews
              </span>
            </div>
          )}

          <div className="ec-detail-price">{formatUsd(product.price)}</div>

          <p className="ec-detail-desc">{product.description}</p>

          <div className="ec-purchase-row">
            <div className="ec-qty-stepper">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="ec-btn primary"
              onClick={handleAddToCart}
            >
              Add to Cart • {formatUsd(product.price * quantity)}
            </button>

            <button
              type="button"
              className="ec-btn secondary"
              onClick={() => {
                handleAddToCart();
                navigate('/cart');
              }}
            >
              Buy Now
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetailsPage;
