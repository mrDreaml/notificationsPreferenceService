import express from 'express';
import usersRouter from './users/index.ts';
import evaluateRouter from './evaluate/index.ts';

const registerRoutes = (app: express.Application) => {
    app.use('/users', usersRouter);
    app.use('/evaluate', evaluateRouter);
};

export default registerRoutes;