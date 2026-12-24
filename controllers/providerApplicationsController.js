import { getProviderApplicationsCollection } from '../config/db.js';
import { validateProviderApplication } from '../utils/validateProviderApplication.js';

const DUPLICATE_MESSAGE = 'A pending application already exists for this email.';

export async function submitProviderApplication(req, res) {
  const { fieldErrors, errors, data } = validateProviderApplication(req.body ?? {});

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors: fieldErrors,
    });
  }

  try {
    const collection = getProviderApplicationsCollection();
    const existing = await collection.findOne({
      email: data.email,
      status: 'pending',
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: DUPLICATE_MESSAGE,
      });
    }

    const now = new Date();
    const result = await collection.insertOne({
      ...data,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });

    return res.status(201).json({
      success: true,
      message: 'Provider application submitted successfully.',
      data: {
        id: result.insertedId.toString(),
        fullName: data.fullName,
        email: data.email,
        serviceCategory: data.serviceCategory,
        status: 'pending',
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: DUPLICATE_MESSAGE,
      });
    }

    console.error('Failed to submit provider application:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit provider application',
    });
  }
}
