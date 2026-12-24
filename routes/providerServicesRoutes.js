import { Router } from 'express';
import {
  createProviderService,
  deleteProviderService,
  getProviderServiceById,
  getProviderServices,
  updateProviderService,
} from '../controllers/providerServicesController.js';

const router = Router();

router.get('/', getProviderServices);
router.post('/', createProviderService);
router.get('/:id', getProviderServiceById);
router.put('/:id', updateProviderService);
router.delete('/:id', deleteProviderService);

export default router;
