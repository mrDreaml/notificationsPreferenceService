import { Router } from 'express';
import * as usersController from '../../controllers/users/index.ts';

const usersRouter = Router();

usersRouter.get('/:id/preferences', usersController.getUserPreferences);

usersRouter.post('/:id/preferences', usersController.updateUserPreferences);

export default usersRouter;