import dotenv from 'dotenv';
import app from './app.js';
import { initFirebase } from './config/firebase.js';

dotenv.config({ path: new URL('./.env', import.meta.url), quiet: true });

const PORT = Number(process.env.PORT) || 5000;

initFirebase();

app.listen(PORT, () => {
  console.info(`[RupeeWise Server] Listening on http://localhost:${PORT}`);
});
