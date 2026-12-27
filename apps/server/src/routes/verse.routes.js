import express from 'express';
import protect from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { saveVerseSchema, updateVerseSchema } from '../validators/verse.validator.js';
import {
  saveVerse,
  getVerses,
  getVerseById,
  updateVerse,
  deleteVerse, restoreVerse, searchByTag, getRelatedVerses
} from '../controllers/verse.controller.js';

const router = express.Router();

router.use(protect);

router.post('/', validate(saveVerseSchema), saveVerse);
router.get('/', getVerses);
router.get('/tag/:tag', searchByTag);
router.get('/:id', getVerseById);
router.get('/:id/related', getRelatedVerses);
router.put('/:id', validate(updateVerseSchema), updateVerse);
router.delete('/:id', deleteVerse);
router.post('/:id/restore', restoreVerse);

export default router;
