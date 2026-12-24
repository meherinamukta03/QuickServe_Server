import { Router } from 'express';
import { submitProviderApplication } from '../controllers/providerApplicationsController.js';

const router = Router();

router.post('/', submitProviderApplication);

export default router;
