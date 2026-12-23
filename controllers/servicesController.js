import { getServicesCollection } from '../config/db.js';

export async function getPublicServices(req, res) {
  try {
    const collection = getServicesCollection();
    const services = await collection
      .find({ status: 'active' })
      .sort({ name: 1 })
      .toArray();

    res.status(200).json({
      success: true,
      message: services.length > 0
        ? 'Services retrieved successfully'
        : 'No services available',
      data: services,
    });
  } catch (error) {
    console.error('Failed to retrieve services:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve services',
    });
  }
}
