import express from 'express';
import { calculateTax, getSlabs, createSlab, updateSlab, deleteSlab } from '../controllers/slabController.js';
import { protect, admin } from '../config/auth.js';

const router = express.Router();

router.post('/calculate', calculateTax);
router.get('/slabs', getSlabs);
router.post('/slabs', protect, admin, createSlab);
router.put('/slabs/:id', protect, admin, updateSlab);
router.delete('/slabs/:id', protect, admin, deleteSlab);

export default router;
