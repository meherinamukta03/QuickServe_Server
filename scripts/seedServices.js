import dotenv from 'dotenv';
import { connectToDatabase, getServicesCollection } from '../config/db.js';

dotenv.config();

const initialServices = [
  {
    name: 'Home Repair',
    slug: 'home-repair',
    description: 'Skilled handymen for fixtures, furniture assembly, and everyday home fixes.',
    category: 'Home Repair',
    icon: 'Wrench',
    image: '/services/home-repair.svg',
    keywords: ['handyman', 'fixture', 'furniture', 'assembly', 'fix'],
    price: 1200,
    provider: { name: 'Rahim Uddin', rating: 4.8, completedJobs: 124 },
    available: true,
    status: 'active',
  },
  {
    name: 'Cleaning Services',
    slug: 'cleaning',
    description: 'Thorough home and deep-cleaning care from trusted local professionals.',
    category: 'Cleaning',
    icon: 'Sparkles',
    image: '/services/cleaning.svg',
    keywords: ['deep clean', 'housekeeping', 'sanitize', 'maid', 'sweep'],
    price: 1500,
    provider: { name: 'CleanCare Team', rating: 4.9, completedJobs: 210 },
    available: true,
    status: 'active',
  },
  {
    name: 'Electrical Services',
    slug: 'electrical',
    description: 'Safe wiring, lighting installation, and electrical troubleshooting at home.',
    category: 'Electrical',
    icon: 'Zap',
    image: '/services/electrical.svg',
    keywords: ['wiring', 'lighting', 'outlet', 'fan', 'switch', 'electrician'],
    price: 1800,
    provider: { name: 'Shafiq Electronics', rating: 4.7, completedJobs: 96 },
    available: true,
    status: 'active',
  },
  {
    name: 'Plumbing Services',
    slug: 'plumbing',
    description: 'Reliable leak repairs, pipe maintenance, and faucet or drainage fixes.',
    category: 'Plumbing',
    icon: 'Droplets',
    image: '/services/plumbing.svg',
    keywords: ['leak', 'pipe', 'tap', 'faucet', 'drain', 'plumber'],
    price: 1400,
    provider: { name: 'Hasan Plumbing', rating: 4.8, completedJobs: 152 },
    available: true,
    status: 'active',
  },
  {
    name: 'Painting Services',
    slug: 'painting',
    description: 'Neat interior and exterior painting with careful preparation and finishes.',
    category: 'Painting',
    icon: 'Paintbrush',
    image: '/services/painting.svg',
    keywords: ['wall', 'interior', 'exterior', 'roller', 'color', 'painter'],
    price: 2500,
    provider: { name: 'ColorCraft Painters', rating: 4.6, completedJobs: 78 },
    available: false,
    status: 'active',
  },
  {
    name: 'Appliance Repair',
    slug: 'appliance-repair',
    description: 'Diagnosis and repair for everyday kitchen and household appliances.',
    category: 'Appliance Repair',
    icon: 'Cog',
    image: '/services/appliance-repair.svg',
    keywords: ['fridge', 'washer', 'oven', 'microwave', 'refrigerator', 'technician'],
    price: 2000,
    provider: { name: 'FixIt Appliances', rating: 4.7, completedJobs: 115 },
    available: true,
    status: 'active',
  },
];

async function seedServices() {
  await connectToDatabase();
  const collection = getServicesCollection();
  const now = new Date();

  for (const service of initialServices) {
    const result = await collection.updateOne(
      { slug: service.slug },
      {
        $set: { ...service, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    console.log(`${result.upsertedCount ? 'Inserted' : 'Updated'}: ${service.name}`);
  }

  console.log(`Seeded ${initialServices.length} services.`);
  process.exit(0);
}

seedServices().catch((error) => {
  console.error('Failed to seed services:', error.message);
  process.exit(1);
});
