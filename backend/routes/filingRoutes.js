import express from 'express';
import {
  submitFiling,
  getMyFilings,
  getAllFilings,
  getFilingById,
  updateFilingStatus,
  downloadFilingPDF
} from '../controllers/filingController.js';
import { protect, admin } from '../config/auth.js';

const router = express.Router();

router.post('/', protect, submitFiling);
router.get('/my-filings', protect, getMyFilings);
router.get('/all', protect, admin, getAllFilings);
router.get('/:id', protect, getFilingById);
router.put('/:id/status', protect, admin, updateFilingStatus);
router.get('/:id/pdf', protect, downloadFilingPDF);

export default router;
