import express, { type Express, type Request, type Response } from 'express';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './config/auth.ts';
import router from './routes/index.ts';

const app: Express = express();

// Better Auth owns /api/auth/*; mount it before any body parser so it can
// verify its own request signatures.
app.all('/api/auth/*splat', toNodeHandler(auth));

app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use('/api/v1',router)
app.get('/', (req: Request, res: Response) => {
  // console.log(req)
  res.send('Hello Rail Body!');
});
// app.listen(port, () => {
//   console.log(`Example app listening on port ${port}`);
// });
export default app;