import type { Request, Response } from 'express';
import * as usersService from '../../services/users/index.ts';

export const getUserPreferences = (_req: Request, res: Response) => {
    const responseData = usersService.getUserPreferences();

    res.json(responseData);
};

export const updateUserPreferences = (_req: Request, res: Response) => {
    usersService.updateUserPreferences();
    res.status(200);
    res.end();
};