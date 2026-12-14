import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchProducts, selectTotalProducts } from '../store/productsSlice';
import { selectFilteredProducts } from '../store/selectors';
import {
  setSelectedCategory,
  setSearchQuery,
  setSortBy,
  setMinRating,
  resetPreferences
} from '../store/preferencesSlice';
import { addToCart } from '../store/cartSlice';

export const formatUsd = (val) => `$${Number(val || 0).toFixed(2)}`;

const CatalogPage = ({ onNotify }) => {
  const dispatch = useDispatch();
  const products = useSelector(selectFilteredProducts);
  const totalCatalogCount = useSelector(selectTotalProducts);
  const { status, error, categories } = useSelector((state) => state.products);
  const prefs = useSelector((state) => state.preferences);

  const handleAdd = (product) => {
    dispatch(addToCart({ product, quantity: 1 }));
    onNotify(`Added "${product.title.slice(0, 34)}..." to cart`);
  };

  return (
    <div className="ec-page">
      {/* Search, Sort & Filter Panel */}
      <section className="ec-filter-panel">
        <div className="ec-filter-top">
          <div>
            <h1 className="ec-page-title">External REST API Product Catalog</h1>
            <p className="ec-page-subtitle">
              Normalized with <code>createEntityAdapter()</code> &amp; filtered via memoized{' '}
              <code>createSelector()</code> from Fake Store API
            </p>
          </div>
          <span className="ec-status-indicator">
            Async State: <strong>{status.toUpperCase()}</strong>
          </span>
        </div>

        {/* Category Tabs */}
        <div className="ec-category-bar" role="tablist">
          <button
            type="button"
            className={`ec-cat-pill ${
              prefs.selectedCategory === 'ALL' ? 'active' : ''
            }`}
            onClick={() => dispatch(setSelectedCategory('ALL'))}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`ec-cat-pill ${
                prefs.selectedCategory === cat ? 'active' : ''
              }`}
              onClick={() => dispatch(setSelectedCategory(cat))}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search, Rating Filter, Sort */}
        <div className="ec-controls-row">
          <input
            type="text"
            className="ec-input ec-search"
            placeholder="Search products by title, description, or category..."
            value={prefs.searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            aria-label="Search products"
          />

          <select
            className="ec-select"
            value={prefs.minRating}
            onChange={(e) => dispatch(setMinRating(Number(e.target.value)))}
            aria-label="Minimum customer rating"
          >
            <option value={0}>All Ratings</option>
            <option value={3}>3.0★ &amp; above</option>
            <option value={4}>4.0★ &amp; above</option>
            <option value={4.5}>4.5★ &amp; above</option>
          </select>

          <select
            className="ec-select"
            value={prefs.sortBy}
            onChange={(e) => dispatch(setSortBy(e.target.value))}
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Top Rated</option>
            <option value="title-asc">Name: A to Z</option>
          </select>

          {(prefs.selectedCategory !== 'ALL' ||
            prefs.searchQuery !== '' ||
            prefs.minRating > 0 ||
            prefs.sortBy !== 'featured') && (
            <button
              type="button"
              className="ec-btn secondary"
              onClick={() => dispatch(resetPreferences())}
            >
              Reset
            </button>
          )}
        </div>
      </section>

      {/* Async Request States: Loading / Failed / Empty / Succeeded */}
      {status === 'loading' && (
        <div className="ec-state-card" role="status">
          <div className="ec-spinner" />
          <h3>Fetching products from Fake Store REST API...</h3>
          <p>Dispatching createAsyncThunk(fetchProducts) &rarr; pending</p>
        </div>
      )}

      {status === 'failed' && (
        <div className="ec-state-card error" role="alert">
          <h3>REST API Request Failed</h3>
          <p>{error}</p>
          <button
            type="button"
            className="ec-btn primary"
            onClick={() => dispatch(fetchProducts())}
          >
            Retry Fetching Products
          </button>
        </div>
      )}

      {status === 'succeeded' && totalCatalogCount > 0 && products.length === 0 && (
        <div className="ec-state-card">
          <h3>No products match your current search or filters</h3>
          <p>Try broadening your keyword search, minimum rating, or selected category.</p>
          <button
            type="button"
            className="ec-btn secondary"
            onClick={() => dispatch(resetPreferences())}
          >
            Clear All Filters
          </button>
        </div>
      )}

      {status === 'succeeded' && products.length > 0 && (
        <>
          <div className="ec-results-count">
            Showing <strong>{products.length}</strong> of{' '}
            <strong>{totalCatalogCount}</strong> normalized product entities
          </div>

          <section className="ec-product-grid">
            {products.map((product) => (
              <article key={product.id} className="ec-product-card">
                <Link
                  to={`/product/${product.id}`}
                  className="ec-product-img-wrap"
                >
                  <img
                    src={product.image}
                    alt={product.title}
                    loading="lazy"
                  />
                </Link>

                <div className="ec-product-body">
                  <div className="ec-product-meta">
                    <span className="ec-cat-tag">{product.category}</span>
                    {product.rating && (
                      <span className="ec-rating">
                        ★ {product.rating.rate} ({product.rating.count})
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/product/${product.id}`}
                    className="ec-product-title"
                  >
                    {product.title}
                  </Link>

                  <div className="ec-product-footer">
                    <span className="ec-price">{formatUsd(product.price)}</span>
                    <div className="ec-card-btns">
                      <Link
                        to={`/product/${product.id}`}
                        className="ec-btn secondary small"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        className="ec-btn primary small"
                        onClick={() => handleAdd(product)}
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  );
};

export default CatalogPage;
