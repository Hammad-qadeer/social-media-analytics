import { Router } from 'express';
import * as postController from '../controllers/post.controller';
import * as analyticsController from '../controllers/analytics.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate } from '../middleware/auth.middleware';
import { checkPostOwnership } from '../middleware/ownership.middleware';
import { createPostSchema, updatePostSchema } from '../validators/post.validator';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Create post
router.post('/', validate(createPostSchema), postController.create);

// List posts with filters
router.get('/', postController.getAll);

// Get single post (requires ownership check)
router.get('/:id', checkPostOwnership, postController.getById);

// Get post analytics (requires ownership check)
router.get('/:id/analytics', checkPostOwnership, analyticsController.getPostAnalytics);

// Update post (requires ownership check)
router.put('/:id', checkPostOwnership, validate(updatePostSchema), postController.update);

// Delete post (requires ownership check)
router.delete('/:id', checkPostOwnership, postController.deletePost);

export default router;
