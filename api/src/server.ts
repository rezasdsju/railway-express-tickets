import app from "./app.ts";
import { connectToMongoDB } from "./config/db.ts";

const port = Number(process.env.PORT ?? 5000);


const startServer = async () => {
  await connectToMongoDB();
  app.listen(port, () => {
    console.log('server is running on port ',port)
  });
}
startServer()