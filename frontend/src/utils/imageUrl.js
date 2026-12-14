/**
 * PashuBazaar Image URL Resolution and Fallback Utility
 * Supports remote URLs (Unsplash/CDN), local uploads (/uploads/*), and domain-specific livestock fallbacks.
 */

export const CATEGORY_FALLBACKS = {
  cow: 'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
  buffalo: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80',
  goat: 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80',
  sheep: 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80',
  bull: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80',
  ox: 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=800&q=80',
  default: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80'
};

const getBackendOrigin = () => {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl && typeof apiUrl === 'string' && apiUrl.startsWith('http')) {
    return apiUrl.replace(/\/api(\/v1)?\/?$/, '');
  }
  // In development, default to backend port 5000 if not specified
  return 'http://localhost:5000';
};

/**
 * Returns a high-resolution authentic livestock fallback image matching the category.
 * @param {string} category 
 * @returns {string}
 */
export const getFallbackImageUrl = (category = '') => {
  const key = (category || '').toLowerCase().trim();
  return CATEGORY_FALLBACKS[key] || CATEGORY_FALLBACKS.default;
};

/**
 * Resolves any image path (remote URL, relative upload path, or missing) into a valid URL.
 * @param {string} imagePath 
 * @param {string} category 
 * @returns {string}
 */
export const resolveImageUrl = (imagePath, category = '') => {
  if (!imagePath || typeof imagePath !== 'string' || !imagePath.trim()) {
    return getFallbackImageUrl(category);
  }

  const trimmed = imagePath.trim();

  // If already absolute or browser blob/data URL
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  // Normalize relative uploads path
  let relativePath = trimmed;
  if (!relativePath.startsWith('/')) {
    relativePath = `/${relativePath}`;
  }

  // If running in development with Vite proxy or production, prefix backend origin
  const origin = getBackendOrigin();
  return `${origin}${relativePath}`;
};

/**
 * Image onError handler to replace broken or 404 images with a category-specific fallback.
 * Prevents broken image icons without infinite error loops.
 * @param {Event} event 
 * @param {string} category 
 */
export const handleImageError = (event, category = '') => {
  const fallback = getFallbackImageUrl(category);
  if (event.target && event.target.src !== fallback) {
    event.target.onerror = null;
    event.target.src = fallback;
  }
};
