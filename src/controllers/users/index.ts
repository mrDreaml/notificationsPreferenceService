import type { Request, Response } from 'express';
import * as usersService from '../../services/users/index.ts';
import type { UUID } from 'crypto';

export const getUserPreferences = async (req: Request, res: Response) => {
    const userId = req.params.id as UUID; // TODO: add validation
    const userPreferences = await usersService.getUserPreferences(userId);

    res.json(userPreferences);
};

export const updateUserPreferences = async (req: Request, res: Response) => {
    const userId = req.params.id as UUID;
    const payload = req.body;

    await usersService.updateUserPreferences({ userId, payload });
    res.status(200);
    res.end();
};