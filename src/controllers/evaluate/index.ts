import type { Request, Response } from 'express';
import * as evaluateService from '../../services/evaluate/index.ts';

export const evaluateNotification = async (req: Request, res: Response) => {
    const payload = req.body;
    const responseData = await evaluateService.evaluateNotification(payload);

    res.json(responseData);
};