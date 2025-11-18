import 'reflect-metadata';
import dotenv from 'dotenv';
dotenv.config();
import { AppDataSource } from './typeorm-helper';
import app from './app';
import { initSocket } from './socket';
const PORT = process.env.PORT || 3000;
async function bootstrap() {
  const conn = await AppDataSource();
  const server = app.listen(PORT, () => {
    console.log(`Server listening on ${PORT}`);
  });
  initSocket(server);
}
bootstrap().catch(err => { console.error(err); process.exit(1); });
