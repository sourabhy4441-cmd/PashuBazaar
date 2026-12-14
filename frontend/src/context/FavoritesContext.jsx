import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getFavorites, addToFavorites, removeFavoriteByAnimal } from '../services/api';

const FavoritesContext = createContext(null);

export const FavoritesProvider = ({ children }) => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]); // Array of animal IDs
  const [favoriteItems, setFavoriteItems] = useState([]); // Array of full favorite objects
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load favorites from API whenever user authenticates
  const loadFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      setFavoriteItems([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getFavorites();
      const list = Array.isArray(data) ? data : [];
      
      const validAnimalIds = list
        .map((fav) => (typeof fav.animal === 'object' && fav.animal !== null ? fav.animal._id : fav.animal))
        .filter(Boolean);

      setFavorites(validAnimalIds);
      setFavoriteItems(list);
    } catch (err) {
      console.error('Failed to load favorites from database:', err);
      setError(err.message || 'Failed to load favorites');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Sync favorites when user changes (login, logout, refresh)
  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const isFavorite = useCallback(
    (animalId) => {
      if (!animalId) return false;
      return favorites.includes(animalId);
    },
    [favorites]
  );

  const addFavorite = async (animalId) => {
    if (!animalId) return false;
    if (favorites.includes(animalId)) return true; // Already favorite

    // Optimistic UI update
    setFavorites((prev) => [...prev, animalId]);

    try {
      const res = await addToFavorites(animalId);
      if (res?.data) {
        setFavoriteItems((prev) => [...prev, res.data]);
      }
      return true;
    } catch (err) {
      console.error('Failed to add favorite to database:', err);
      // Revert optimistic update
      setFavorites((prev) => prev.filter((id) => id !== animalId));
      return false;
    }
  };

  const removeFavorite = async (animalId) => {
    if (!animalId) return false;
    if (!favorites.includes(animalId)) return true;

    // Optimistic UI update
    setFavorites((prev) => prev.filter((id) => id !== animalId));
    setFavoriteItems((prev) =>
      prev.filter((item) => {
        const id = typeof item.animal === 'object' ? item.animal?._id : item.animal;
        return id !== animalId;
      })
    );

    try {
      await removeFavoriteByAnimal(animalId);
      return true;
    } catch (err) {
      console.error('Failed to remove favorite from database:', err);
      // Rollback on error
      loadFavorites();
      return false;
    }
  };

  const toggleFavorite = async (animalId) => {
    if (isFavorite(animalId)) {
      return await removeFavorite(animalId);
    } else {
      return await addFavorite(animalId);
    }
  };

  const value = {
    favorites,
    favoriteItems,
    loading,
    error,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    loadFavorites,
    favoritesCount: favorites.length
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
