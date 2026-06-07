import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { protect, admin } from '../config/auth.js';
import {
  getSettings, updateSettings,
  getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial,
  getTeam, createTeam, updateTeam, deleteTeam,
  getPartners, createPartner, deletePartner,
  getGallery, createGallery, deleteGallery,
  getFaqs, createFaq, updateFaq, deleteFaq,
  getBlogs, createBlog, updateBlog, deleteBlog
} from '../controllers/cmsController.js';

const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // limit 5MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp|gif|svg/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Images only (jpeg, jpg, png, webp, gif, svg)'));
    }
  }
});

// File upload endpoint
router.post('/upload', protect, admin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

// Settings
router.get('/settings', getSettings);
router.put('/settings', protect, admin, updateSettings);

// Testimonials
router.get('/testimonials', getTestimonials);
router.post('/testimonials', protect, admin, createTestimonial);
router.put('/testimonials/:id', protect, admin, updateTestimonial);
router.delete('/testimonials/:id', protect, admin, deleteTestimonial);

// Team
router.get('/team', getTeam);
router.post('/team', protect, admin, createTeam);
router.put('/team/:id', protect, admin, updateTeam);
router.delete('/team/:id', protect, admin, deleteTeam);

// Partners
router.get('/partners', getPartners);
router.post('/partners', protect, admin, createPartner);
router.delete('/partners/:id', protect, admin, deletePartner);

// Gallery
router.get('/gallery', getGallery);
router.post('/gallery', protect, admin, createGallery);
router.delete('/gallery/:id', protect, admin, deleteGallery);

// FAQs
router.get('/faqs', getFaqs);
router.post('/faqs', protect, admin, createFaq);
router.put('/faqs/:id', protect, admin, updateFaq);
router.delete('/faqs/:id', protect, admin, deleteFaq);

// Blogs
router.get('/blogs', getBlogs);
router.post('/blogs', protect, admin, createBlog);
router.put('/blogs/:id', protect, admin, updateBlog);
router.delete('/blogs/:id', protect, admin, deleteBlog);

export default router;
