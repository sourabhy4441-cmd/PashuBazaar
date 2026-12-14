import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RoleRoute from './components/RoleRoute';
import PageLoader from './components/PageLoader';

// Code-split route components for rapid initial load & optimal chunk caching
const HomePage = lazy(() => import('./pages/HomePage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SellAnimalPage = lazy(() => import('./pages/SellAnimalPage'));
const BuyAnimalsPage = lazy(() => import('./pages/BuyAnimalsPage'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const AnimalDetailsPage = lazy(() => import('./pages/AnimalDetailsPage'));
const ComparePage = lazy(() => import('./pages/ComparePage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const BuyerDashboardPage = lazy(() => import('./pages/BuyerDashboardPage'));
const SellerDashboardPage = lazy(() => import('./pages/SellerDashboardPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const BuyerProfilePage = lazy(() => import('./pages/BuyerProfilePage'));
const SellerProfilePage = lazy(() => import('./pages/SellerProfilePage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));

// Error Boundary prevents blank screen on uncaught render errors
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('PashuBazaar ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
          <h2 style={{ color: '#1b4332', marginBottom: '1rem' }}>Something went wrong</h2>
          <p style={{ color: '#666', marginBottom: '1rem' }}>
            {this.state.error?.message || 'An unexpected error occurred.'}
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.href = '/';
            }}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#1b4332',
              color: 'white',
              border: 'none',
              borderRadius: '0.75rem',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Return to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <div className="app-shell">
        <Navbar />
        <main>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/sell-animal" element={<SellAnimalPage />} />
              <Route path="/buy-animals" element={<BuyAnimalsPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/animal/:id" element={<AnimalDetailsPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              
              {/* Master Role-Routed Pages */}
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />

              {/* Dedicated Role-Protected Pages */}
              <Route
                path="/buyer/dashboard"
                element={
                  <RoleRoute allowedRoles={['buyer']}>
                    <BuyerDashboardPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/seller/dashboard"
                element={
                  <RoleRoute allowedRoles={['seller', 'admin']}>
                    <SellerDashboardPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/buyer/profile"
                element={
                  <RoleRoute allowedRoles={['buyer']}>
                    <BuyerProfilePage />
                  </RoleRoute>
                }
              />
              <Route
                path="/seller/profile"
                element={
                  <RoleRoute allowedRoles={['seller', 'admin']}>
                    <SellerProfilePage />
                  </RoleRoute>
                }
              />

              <Route path="/admin" element={<AdminPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </ErrorBoundary>
  );
}

export default App;
