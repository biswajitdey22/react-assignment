import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchCategories } from './store/productsSlice';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import MiddlewareDrawer from './components/MiddlewareDrawer';
import CatalogPage from './pages/CatalogPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import OrdersHistoryPage from './pages/OrdersHistoryPage';

const App = () => {
  const dispatch = useDispatch();
  const productsStatus = useSelector((state) => state.products.status);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (productsStatus === 'idle') {
      dispatch(fetchProducts());
      dispatch(fetchCategories());
    }
  }, [productsStatus, dispatch]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  return (
    <div className="ec-app">
      {toast && (
        <aside className="ec-toast" role="status">
          {toast}
        </aside>
      )}

      <Navbar onToggleInspector={() => setInspectorOpen((v) => !v)} />

      <main className="ec-container">
        <Routes>
          <Route path="/" element={<CatalogPage onNotify={notify} />} />
          <Route
            path="/product/:id"
            element={<ProductDetailsPage onNotify={notify} />}
          />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage onNotify={notify} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order-confirmation/:orderId"
            element={
              <ProtectedRoute>
                <OrderConfirmationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersHistoryPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      <MiddlewareDrawer
        isOpen={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
      />

      <footer className="ec-footer">
        <div className="ec-footer-inner">
          <span>NovaMart • Assignment 12 Redux Toolkit E-Commerce</span>
          <span>
            configureStore • createEntityAdapter • createAsyncThunk • Memoized Selectors
            • Custom Middleware
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;
