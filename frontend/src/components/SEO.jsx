import React, { useEffect } from 'react';

/**
 * Lightweight, high-performance SEO component
 * Dynamically synchronizes document title, standard meta tags, Open Graph,
 * Twitter cards, and Schema.org JSON-LD structured data without external packages.
 */
export default function SEO({
  title,
  description = "India's premier trusted livestock marketplace. Buy and sell verified cows, buffaloes, goats, and dairy cattle directly with farmers.",
  keywords = "pashubazaar, cattle marketplace, buy cow, sell buffalo, dairy cattle India, Murrah buffalo, Gir cow, Sahiwal cow, livestock trading",
  canonical,
  ogType = 'website',
  ogImage = '/pashubazaar-og.png',
  schema = null
}) {
  useEffect(() => {
    // 1. Update Document Title
    const formattedTitle = title
      ? `${title} | PashuBazaar`
      : "PashuBazaar — India's Premier Livestock & Cattle Marketplace";
    document.title = formattedTitle;

    // Helper to create or update meta tag
    const setMetaTag = (attribute, attrValue, content) => {
      let tag = document.querySelector(`meta[${attribute}="${attrValue}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, attrValue);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content || '');
    };

    // 2. Standard Meta Tags
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'keywords', keywords);

    // 3. Open Graph Tags
    setMetaTag('property', 'og:title', formattedTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:url', canonical || window.location.href);
    if (ogImage) {
      const fullImageUrl = ogImage.startsWith('http') ? ogImage : `${window.location.origin}${ogImage}`;
      setMetaTag('property', 'og:image', fullImageUrl);
    }

    // 4. Twitter Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', formattedTitle);
    setMetaTag('name', 'twitter:description', description);
    if (ogImage) {
      const fullImageUrl = ogImage.startsWith('http') ? ogImage : `${window.location.origin}${ogImage}`;
      setMetaTag('name', 'twitter:image', fullImageUrl);
    }

    // 5. Canonical Link Tag
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonical || window.location.href);

    // 6. Schema.org JSON-LD Structured Data
    let schemaScript = document.getElementById('pashubazaar-schema-ld');
    if (schema) {
      if (!schemaScript) {
        schemaScript = document.createElement('script');
        schemaScript.id = 'pashubazaar-schema-ld';
        schemaScript.type = 'application/ld+json';
        document.head.appendChild(schemaScript);
      }
      schemaScript.textContent = JSON.stringify(schema);
    } else if (schemaScript) {
      schemaScript.remove();
    }
  }, [title, description, keywords, canonical, ogType, ogImage, schema]);

  return null;
}
