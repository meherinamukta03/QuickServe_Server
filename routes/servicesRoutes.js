import { Router } from 'express';
import { getPublicServices } from '../controllers/servicesController.js';

const router = Router();

router.get('/', getPublicServices);

export default router;
