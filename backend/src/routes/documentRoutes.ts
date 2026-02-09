import { Router } from 'express';
import { body, query } from 'express-validator';
import * as documentController from '../controllers/documentController';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validateRequest';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Document CRUD operations
router.post(
  '/',
  [
    body('title')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title cannot exceed 200 characters'),
    body('content')
      .optional()
      .isString()
      .withMessage('Content must be a string'),
    body('tags')
      .optional()
      .isArray()
      .withMessage('Tags must be an array'),
  ],
  validateRequest,
  documentController.createDocument
);

router.get(
  '/',
  [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('status')
      .optional()
      .isIn(['draft', 'published', 'archived'])
      .withMessage('Invalid status'),
    query('search')
      .optional()
      .isString()
      .withMessage('Search must be a string'),
  ],
  validateRequest,
  documentController.getDocuments
);

router.get('/analytics', documentController.getAnalytics);

router.get(
  '/:id',
  documentController.getDocument
);

router.put(
  '/:id',
  [
    body('title')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Title cannot exceed 200 characters'),
    body('content')
      .optional()
      .isString()
      .withMessage('Content must be a string'),
    body('status')
      .optional()
      .isIn(['draft', 'published', 'archived'])
      .withMessage('Invalid status'),
    body('tags')
      .optional()
      .isArray()
      .withMessage('Tags must be an array'),
  ],
  validateRequest,
  documentController.updateDocument
);

router.delete(
  '/:id',
  documentController.deleteDocument
);

// AI-powered features
router.post(
  '/:id/analyze',
  documentController.analyzeDocument
);

router.post(
  '/:id/suggestions/:suggestionId/accept',
  [
    body('suggestionId')
      .notEmpty()
      .withMessage('Suggestion ID is required'),
  ],
  validateRequest,
  documentController.acceptSuggestion
);

router.post(
  '/:id/suggestions/:suggestionId/reject',
  [
    body('suggestionId')
      .notEmpty()
      .withMessage('Suggestion ID is required'),
  ],
  validateRequest,
  documentController.rejectSuggestion
);

router.post(
  '/paraphrase',
  [
    body('text')
      .notEmpty()
      .withMessage('Text is required')
      .isLength({ max: 5000 })
      .withMessage('Text cannot exceed 5000 characters'),
    body('tone')
      .optional()
      .isIn(['professional', 'casual', 'academic', 'creative'])
      .withMessage('Invalid tone'),
  ],
  validateRequest,
  documentController.paraphraseSelection
);

export default router;
