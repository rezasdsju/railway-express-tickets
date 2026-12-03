import express, { type Request, type Response } from 'express';

const availabilityRouter = express.Router();

availabilityRouter.get('/', (req: Request, res: Response) => {
  res.send('Railway server is available');
});

availabilityRouter.get('/events',async(req,res)=>{
    res.send({message:'Tom Tom'})
})
export default availabilityRouter