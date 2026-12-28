import express from 'express';
import protect from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { saveVerseSchema, updateVerseSchema } from '../validators/verse.validator.js';
import { listQuerySchema, objectIdParamsSchema } from '../validators/common.validator.js';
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
router.get('/', validate(listQuerySchema, 'query'), getVerses);
router.get('/tag/:tag', searchByTag);
router.get('/:id', validate(objectIdParamsSchema, 'params'), getVerseById);
router.get('/:id/related', validate(objectIdParamsSchema, 'params'), getRelatedVerses);
router.put('/:id', validate(objectIdParamsSchema, 'params'), validate(updateVerseSchema), updateVerse);
router.delete('/:id', validate(objectIdParamsSchema, 'params'), deleteVerse);
router.post('/:id/restore', validate(objectIdParamsSchema, 'params'), restoreVerse);

export default router;
