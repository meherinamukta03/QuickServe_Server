import express from 'express';
import cors from 'cors';

const app = express();

app.use(express.json());
app.use(cors());

app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to QuickServe API',
    project: 'QuickServe'
  });
});

export default app;
