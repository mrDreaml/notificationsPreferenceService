import type { Request, Response } from 'express';
import type { UUID } from 'crypto';
import * as evaluateService from '../../services/evaluate/index.ts';

export const evaluateNotification = async (req: Request, res: Response) => {
    const userId = req.params.id as UUID;
    const payload = req.body;
    const responseData = await evaluateService.evaluateNotification({ userId, payload });

    res.json(responseData);
};