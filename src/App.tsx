import { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import ProductDetails from './components/ProductDetails';
import About from './About';
import FAQ from './FAQ';
import Contact from './components/Contact';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductGrid from './components/ProductGrid';
import HomeFAQ from './components/HomeFAQ';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import Footer from './components/Footer';
import { useCart } from './hooks/useCart';
import type { Category, Product } from './data/products';
import BlogList from './components/BlogList';
import BlogDetails from './components/BlogDetails';


import CategoryPage from './components/CategoryPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const cart = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Header ki category kisi bhi page se dabayen to products nazar aayen
  const pickCategory = (c: Category | 'All') => {
    setActiveCategory(c);
    if (pathname !== '/') navigate('/');
  };

  const handleAdd = (product: Product) => {
    cart.add(product);
  };

  const handleCheckout = () => {
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen bg-ink-900 flex flex-col justify-between">
      <ScrollToTop />

      {/* Global Header */}
      <Header
        search={search}
        onSearch={setSearch}
        activeCategory={activeCategory}
        onCategory={pickCategory}
        cartCount={cart.count}
        onCartClick={() => setCartOpen(true)}
      />

      {/* Page Routing */}
      <main className="flex-grow">
        <Routes>
          {/* Main Home Page */}
          <Route
            path="/"
            element={
              <>
                <Hero />
                <ProductGrid onCategory={setActiveCategory}
                  search={search}
                  activeCategory={activeCategory}
                  onAdd={handleAdd}
                />
                <HomeFAQ />
              </>
            }
          />

          <Route path="/category/:name" element={<CategoryPage search={search} onAdd={handleAdd} />} />

          {/* Dedicated Product Details Page */}
          <Route
            path="/product/:id"
            element={<ProductDetails onAdd={handleAdd} />}
          />

          {/* About Page Route */}
          <Route path="/about" element={<About />} />

          {/* FAQ Page Route */}
          <Route path="/faq" element={<FAQ />} />

          {/* Contact Us Route */}
          <Route path="/contact" element={<Contact />} />
          <Route path="/blog" element={<BlogList />} />
          <Route path="/blog/:slug" element={<BlogDetails />} />

        </Routes>
      </main>

      {/* Global Footer */}
      <Footer />

      {/* Global Drawers & Modals */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onCheckout={handleCheckout}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
      />
    </div>
  );
}
