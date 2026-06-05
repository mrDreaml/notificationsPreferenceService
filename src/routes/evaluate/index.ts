import { Router } from 'express';
import * as evaluateController from '../../controllers/evaluate/index.ts';

const evaluateRouter = Router();

evaluateRouter.post('/', evaluateController.evaluateNotification);

export default evaluateRouter;