import 'dotenv/config';
import app from './app.js';
import { initFirebase } from './config/firebase.js';

const PORT = Number(process.env.PORT) || 5000;

initFirebase();

app.listen(PORT, () => {
  console.info(`[RupeeWise Server] Listening on http://localhost:${PORT}`);
});
