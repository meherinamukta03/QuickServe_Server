import { ObjectId } from 'mongodb';
import { getServicesCollection } from '../config/db.js';
import { escapeRegex, parseServiceQuery } from '../utils/validateServiceQuery.js';

const SORT_SPECS = {
  name_asc: { name: 1 },
  price_asc: { price: 1, name: 1 },
  price_desc: { price: -1, name: 1 },
  newest: { createdAt: -1 },
};

function buildServiceFilter({ q, category, minPrice, maxPrice, available }) {
  const filter = { status: 'active' };

  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { name: regex },
      { description: regex },
      { category: regex },
      { keywords: regex },
    ];
  }

  if (category) {
    const escaped = escapeRegex(category);
    filter.$and = [
      {
        $or: [
          { category: new RegExp(`^${escaped}$`, 'i') },
          { slug: escaped },
        ],
      },
    ];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  if (available !== undefined) {
    filter.available = available;
  }

  return filter;
}

export async function getPublicServices(req, res) {
  const { errors, query: parsed } = parseServiceQuery(req.query);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors[0] });
  }

  try {
    const collection = getServicesCollection();
    const filter = buildServiceFilter(parsed);
    let services;

    if (parsed.sort === 'relevant' && parsed.q) {
      const regex = new RegExp(escapeRegex(parsed.q), 'i');
      services = await collection
        .aggregate([
          { $match: filter },
          {
            $addFields: {
              relevanceScore: {
                $sum: [
                  { $cond: [{ $regexMatch: { input: { $ifNull: ['$name', ''] }, regex } }, 3, 0] },
                  { $cond: [{ $regexMatch: { input: { $ifNull: ['$category', ''] }, regex } }, 2, 0] },
                  { $cond: [{ $regexMatch: { input: { $ifNull: ['$description', ''] }, regex } }, 1, 0] },
                ],
              },
            },
          },
          { $sort: { relevanceScore: -1, name: 1 } },
          { $project: { relevanceScore: 0 } },
        ])
        .toArray();
    } else {
      const sortSpec = SORT_SPECS[parsed.sort] ?? SORT_SPECS.name_asc;
      services = await collection.find(filter).sort(sortSpec).toArray();
    }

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

export async function getServiceCategories(req, res) {
  try {
    const categories = await getServicesCollection()
      .distinct('category', { status: 'active' });

    res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully',
      data: categories.sort((a, b) => String(a).localeCompare(String(b))),
    });
  } catch (error) {
    console.error('Failed to retrieve categories:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve categories',
    });
  }
}

export async function getServiceById(req, res) {
  const { id } = req.params;

  if (!/^[0-9a-fA-F]{24}$/.test(id) || !ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid service ID.',
    });
  }

  try {
    const service = await getServicesCollection().findOne({
      _id: new ObjectId(id),
      status: 'active',
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Service retrieved successfully',
      data: service,
    });
  } catch (error) {
    console.error('Failed to retrieve service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve service',
    });
  }
}
