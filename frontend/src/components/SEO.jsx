import React, { useEffect } from 'react';
import { API_BASE } from '../context/AuthContext';

const SEO = ({ title, description, keywords, ogTitle, ogDesc, ogImage, twitterTitle, twitterDesc, twitterImage, canonical, structured }) => {
  useEffect(() => {
    const updateSEO = async () => {
      let defaults = {
        seoTitle: 'DIGITAX — Your Digital Tax Advisor | FBR Tax Filing Pakistan',
        seoDescription: 'Simplify your annual income tax returns with Pakistan\'s leading digital tax advisor.',
        seoKeywords: 'FBR tax filing, Pakistan tax return, income tax, STRN, NTN registration, digital tax advisor',
        ogTitle: 'DIGITAX — Your Digital Tax Advisor',
        ogDescription: 'File your income tax returns securely in under 6 minutes.',
        ogImage: '/digitax-logo.png',
        twitterTitle: 'DIGITAX Pakistan',
        twitterDescription: 'Register NTN & File FBR Taxes Online',
        twitterImage: '/digitax-logo.png',
        canonicalUrl: 'http://localhost:5173',
        structuredData: ''
      };

      try {
        const res = await fetch(`${API_BASE}/cms/settings`);
        if (res.ok) {
          const cmsData = await res.json();
          if (cmsData) {
            defaults = { ...defaults, ...cmsData };
          }
        }
      } catch (e) {
        console.error('Failed to fetch CMS SEO tags:', e);
      }

      // Title
      document.title = title || defaults.seoTitle;

      // Helper to update or create meta tags
      const setMeta = (nameOrProperty, value, isProperty = false) => {
        if (!value) return;
        const selector = isProperty ? `meta[property="${nameOrProperty}"]` : `meta[name="${nameOrProperty}"]`;
        let element = document.querySelector(selector);
        if (!element) {
          element = document.createElement('meta');
          if (isProperty) {
            element.setAttribute('property', nameOrProperty);
          } else {
            element.setAttribute('name', nameOrProperty);
          }
          document.head.appendChild(element);
        }
        element.setAttribute('content', value);
      };

      // Set tags
      setMeta('description', description || defaults.seoDescription);
      setMeta('keywords', keywords || defaults.seoKeywords);

      // Open Graph
      setMeta('og:title', ogTitle || title || defaults.ogTitle, true);
      setMeta('og:description', ogDesc || description || defaults.ogDescription, true);
      setMeta('og:image', ogImage || defaults.ogImage, true);
      setMeta('og:url', canonical || defaults.canonicalUrl, true);
      setMeta('og:type', 'website', true);

      // Twitter Cards
      setMeta('twitter:card', 'summary_large_image');
      setMeta('twitter:title', twitterTitle || title || defaults.twitterTitle);
      setMeta('twitter:description', twitterDesc || description || defaults.twitterDescription);
      setMeta('twitter:image', twitterImage || defaults.twitterImage);

      // Canonical Link
      const canonicalLinkUrl = canonical || defaults.canonicalUrl;
      if (canonicalLinkUrl) {
        let link = document.querySelector('link[rel="canonical"]');
        if (!link) {
          link = document.createElement('link');
          link.setAttribute('rel', 'canonical');
          document.head.appendChild(link);
        }
        link.setAttribute('href', canonicalLinkUrl);
      }

      // Structured Data (JSON-LD)
      const structuredJson = structured || defaults.structuredData;
      if (structuredJson) {
        // Remove existing JSON-LD script if any
        const existingScript = document.getElementById('digitax-jsonld');
        if (existingScript) {
          existingScript.remove();
        }

        try {
          const script = document.createElement('script');
          script.type = 'application/ld+json';
          script.id = 'digitax-jsonld';
          script.text = typeof structuredJson === 'object' ? JSON.stringify(structuredJson) : structuredJson;
          document.head.appendChild(script);
        } catch (err) {
          console.error('JSON-LD parsing error:', err);
        }
      }
    };

    updateSEO();
  }, [title, description, keywords, ogTitle, ogDesc, ogImage, twitterTitle, twitterDesc, twitterImage, canonical, structured]);

  return null;
};

export default SEO;
