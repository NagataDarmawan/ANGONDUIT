import express from 'express';
import cors from 'cors';
import routes from './routes/index.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { sendSuccess } from './helpers/response.helper.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  sendSuccess(res, 'Selamat datang di AngonDuit API');
});

app.use('/api', routes);

app.use(errorHandler);

export default app;