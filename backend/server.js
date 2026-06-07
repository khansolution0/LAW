import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import connectDB from './config/db.js';

// Route Imports
import authRoutes from './routes/authRoutes.js';
import calculatorRoutes from './routes/calculatorRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import cmsRoutes from './routes/cmsRoutes.js';
import filingRoutes from './routes/filingRoutes.js';

// Load Env
dotenv.config();

// Connect DB
connectDB();

const app = express();

// Standard Middlewares
app.use(cors());
app.use(express.json());

// Create uploads folder if not exists
const uploadsDir = './uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

import { Settings, Blog } from './models/index.js';

// Serve uploaded images statically
app.use('/uploads', express.static(path.resolve(uploadsDir)));

// Robots.txt dynamic endpoint
app.get('/robots.txt', async (req, res) => {
  try {
    const settings = await Settings.findOne({});
    res.type('text/plain');
    res.send(settings?.robotsTxt || 'User-agent: *\nDisallow: /admin\nDisallow: /dashboard');
  } catch {
    res.type('text/plain');
    res.send('User-agent: *\nDisallow: /admin\nDisallow: /dashboard');
  }
});

// Sitemap.xml dynamic endpoint
app.get('/sitemap.xml', async (req, res) => {
  try {
    const settings = await Settings.findOne({});
    const domain = settings?.canonicalUrl || 'http://localhost:5173';
    const blogs = await Blog.find({});
    
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    
    const paths = ['', '/tax-tools', '/services', '/sales-tax', '/reviews', '/blog', '/privacy-policy', '/terms'];
    paths.forEach(p => {
      xml += `  <url>\n    <loc>${domain}${p}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${p === '' ? '1.0' : '0.8'}</priority>\n  </url>\n`;
    });
    
    blogs.forEach(b => {
      xml += `  <url>\n    <loc>${domain}/blog/${b._id}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>\n`;
    });
    
    xml += `</urlset>`;
    res.type('application/xml');
    res.send(xml);
  } catch (error) {
    res.status(500).send('Sitemap generation error');
  }
});

// Register Routes
app.use('/api/auth', authRoutes);
app.use('/api/calculator', calculatorRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/cms', cmsRoutes);
app.use('/api/filing', filingRoutes);

// Root fallback check
app.get('/', (req, res) => {
  res.json({ message: 'DIGITAX API Server is running smoothly.' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`DIGITAX Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});
