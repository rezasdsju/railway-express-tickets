import express, { type Express, type Request, type Response } from 'express';
import router from './routes/index.ts';

const app: Express = express();

app.use('/api/v1',router)
app.get('/', (req: Request, res: Response) => {
  res.send('Hello Rail Body!');
});

// app.listen(port, () => {
//   console.log(`Example app listening on port ${port}`);
// });
export default app;