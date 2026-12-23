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
    status: 'active',
  },
  {
    name: 'Cleaning Services',
    slug: 'cleaning',
    description: 'Thorough home and deep-cleaning care from trusted local professionals.',
    category: 'Cleaning',
    icon: 'Sparkles',
    status: 'active',
  },
  {
    name: 'Electrical Services',
    slug: 'electrical',
    description: 'Safe wiring, lighting installation, and electrical troubleshooting at home.',
    category: 'Electrical',
    icon: 'Zap',
    status: 'active',
  },
  {
    name: 'Plumbing Services',
    slug: 'plumbing',
    description: 'Reliable leak repairs, pipe maintenance, and faucet or drainage fixes.',
    category: 'Plumbing',
    icon: 'Droplets',
    status: 'active',
  },
  {
    name: 'Painting Services',
    slug: 'painting',
    description: 'Neat interior and exterior painting with careful preparation and finishes.',
    category: 'Painting',
    icon: 'Paintbrush',
    status: 'active',
  },
  {
    name: 'Appliance Repair',
    slug: 'appliance-repair',
    description: 'Diagnosis and repair for everyday kitchen and household appliances.',
    category: 'Appliance Repair',
    icon: 'Cog',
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
