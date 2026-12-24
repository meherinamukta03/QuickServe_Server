import { randomBytes } from 'node:crypto';
import { ObjectId } from 'mongodb';
import { getServicesCollection } from '../config/db.js';
import { getServiceById } from './servicesController.js';
import { isValidEmail, slugify, validateProviderService } from '../utils/validateProviderService.js';

const CATEGORY_ICONS = {
  'Home Repair': 'Wrench',
  Cleaning: 'Sparkles',
  Electrical: 'Zap',
  Plumbing: 'Droplets',
  Painting: 'Paintbrush',
  'Appliance Repair': 'Cog',
};

function isValidObjectId(id) {
  return /^[0-9a-fA-F]{24}$/.test(id) && ObjectId.isValid(id);
}

function iconForCategory(category) {
  return CATEGORY_ICONS[category] || 'Wrench';
}

async function makeUniqueSlug(collection, name) {
  const base = slugify(name) || 'service';
  const existing = await collection.findOne({ slug: base });
  return existing ? `${base}-${randomBytes(3).toString('hex')}` : base;
}

export async function getProviderServices(req, res) {
  const providerEmail = typeof req.query.providerEmail === 'string'
    ? req.query.providerEmail.trim().toLowerCase()
    : '';

  if (!isValidEmail(providerEmail)) {
    return res.status(400).json({
      success: false,
      message: 'A valid providerEmail query parameter is required.',
    });
  }

  try {
    const services = await getServicesCollection()
      .find({ 'provider.email': providerEmail, status: 'active' })
      .sort({ createdAt: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      message: services.length > 0
        ? 'Provider services retrieved successfully'
        : 'No services found for this provider',
      data: services,
    });
  } catch (error) {
    console.error('Failed to retrieve provider services:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve provider services',
    });
  }
}

export async function createProviderService(req, res) {
  const { fieldErrors, errors, data } = validateProviderService(req.body ?? {});

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors: fieldErrors,
    });
  }

  try {
    const collection = getServicesCollection();
    const now = new Date();
    const service = {
      ...data,
      slug: await makeUniqueSlug(collection, data.name),
      icon: iconForCategory(data.category),
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(service);
    return res.status(201).json({
      success: true,
      message: 'Service created successfully.',
      data: { ...service, _id: result.insertedId.toString() },
    });
  } catch (error) {
    console.error('Failed to create service:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create service',
    });
  }
}

export async function updateProviderService(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid service ID.' });
  }

  const { fieldErrors, errors, data } = validateProviderService(req.body ?? {});
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors: fieldErrors,
    });
  }

  try {
    const updated = await getServicesCollection().findOneAndUpdate(
      { _id: new ObjectId(id), status: 'active' },
      {
        $set: {
          ...data,
          icon: iconForCategory(data.category),
          updatedAt: new Date(),
        },
      },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Service updated successfully.',
      data: updated,
    });
  } catch (error) {
    console.error('Failed to update service:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update service',
    });
  }
}

export async function deleteProviderService(req, res) {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid service ID.' });
  }

  try {
    const deleted = await getServicesCollection().findOneAndDelete({
      _id: new ObjectId(id),
      status: 'active',
    });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Service deleted successfully.',
      data: { id },
    });
  } catch (error) {
    console.error('Failed to delete service:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete service',
    });
  }
}

export { getServiceById as getProviderServiceById };
