import { Router } from 'express';
import {
  getPublicServices,
  getServiceById,
  getServiceCategories,
} from '../controllers/servicesController.js';

const router = Router();

router.get('/', getPublicServices);
router.get('/categories', getServiceCategories);
router.get('/:id', getServiceById);

export default router;
