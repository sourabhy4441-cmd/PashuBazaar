import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SellerProfilePage from './SellerProfilePage';
import BuyerProfilePage from './BuyerProfilePage';

function ProfilePage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login?redirect=/profile');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-forest-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return null;

  return user.role === 'seller' || user.role === 'admin' ? (
    <SellerProfilePage />
  ) : (
    <BuyerProfilePage />
  );
}

export default ProfilePage;
