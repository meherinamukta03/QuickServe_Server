import express from 'express';
import cors from 'cors';
import servicesRoutes from './routes/servicesRoutes.js';
import providerApplicationsRoutes from './routes/providerApplicationsRoutes.js';
import providerServicesRoutes from './routes/providerServicesRoutes.js';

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

app.use('/api/services', servicesRoutes);
app.use('/api/provider-applications', providerApplicationsRoutes);
app.use('/api/provider-services', providerServicesRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found',
  });
});

app.use((err, req, res, next) => {
  console.error('Unhandled API error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.status === 400 ? 'Invalid request payload' : 'Internal server error',
  });
});

export default app;
