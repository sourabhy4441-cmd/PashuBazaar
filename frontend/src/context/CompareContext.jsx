import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [compareList, setCompareList] = useState(() => {
    try {
      const saved = localStorage.getItem('pashu_compare');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [compareError, setCompareError] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('pashu_compare', JSON.stringify(compareList));
    } catch (err) {
      console.warn('Failed to save comparison to localStorage:', err);
    }
  }, [compareList]);

  const clearError = useCallback(() => {
    setCompareError(null);
  }, []);

  const addToCompare = useCallback(
    (animal) => {
      if (!animal?._id) return false;
      setCompareError(null);

      if (compareList.some((item) => item._id === animal._id)) {
        setCompareError(`"${animal.title || animal.name || 'This animal'}" is already in your comparison list.`);
        return false;
      }

      if (compareList.length >= 4) {
        setCompareError('Maximum 4 animals can be compared at once. Please remove one to add another.');
        return false;
      }

      setCompareList((prev) => [...prev, animal]);
      return true;
    },
    [compareList]
  );

  const removeFromCompare = useCallback((animalId) => {
    setCompareList((prev) => prev.filter((item) => item._id !== animalId));
    setCompareError(null);
  }, []);

  const clearCompare = useCallback(() => {
    setCompareList([]);
    setCompareError(null);
  }, []);

  const isInCompare = useCallback(
    (animalId) => {
      if (!animalId) return false;
      return compareList.some((item) => item._id === animalId);
    },
    [compareList]
  );

  const value = {
    compareList,
    compareCount: compareList.length,
    compareError,
    clearError,
    addToCompare,
    removeFromCompare,
    clearCompare,
    isInCompare
  };

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
}
