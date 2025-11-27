import { Router } from 'express';
import { settingsController } from '../controllers/SettingsController';

const router = Router();

router.get('/apis', settingsController.getApiSettings.bind(settingsController));
router.put('/apis', settingsController.updateApiSettings.bind(settingsController));
router.get('/integrations', settingsController.getIntegrationStatus.bind(settingsController));

export default router;



