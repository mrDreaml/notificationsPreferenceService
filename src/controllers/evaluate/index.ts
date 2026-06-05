import type { Request, Response } from 'express';
import * as evaluateService from '../../services/evaluate/index.ts';

export const evaluateNotification = (_req: Request, res: Response) => {
    const responseData = evaluateService.evaluateNotification();

    res.json(responseData);   
};