// Seeds: 1 admin, 10 categories, 1 demo customer, 10 sample workers (Kohat and Peshawar).
// Run: npm run seed   (add --reset to wipe users/profiles/categories first)
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { User, Category, WorkerProfile } = require('./models');

const CATEGORIES = [
  'Plumber', 'Electrician', 'Carpenter', 'AC Technician', 'Painter',
  'Mechanic', 'Cleaner', 'Mason', 'Welder', 'General Labour',
];

const WORKERS = [
  ['Imran Khan', 'Plumber', 'Kohat', 'KDA', ['Pipe fitting', 'Leak repair', 'Geyser install'], 8, 1500, 'approved', 'available', 4.6],
  ['Bilal Ahmed', 'Plumber', 'Peshawar', 'Hayatabad', ['Bathroom fitting', 'Drain cleaning'], 5, 1200, 'approved', 'available', 4.2],
  ['Usman Ali', 'Electrician', 'Kohat', 'Jungle Khel', ['House wiring', 'UPS install', 'Fan repair'], 10, 1800, 'approved', 'available', 4.8],
  ['Fahad Shah', 'Electrician', 'Peshawar', 'University Town', ['Solar panels', 'DB board'], 6, 2000, 'approved', 'unavailable', 4.0],
  ['Naveed Iqbal', 'Carpenter', 'Kohat', 'Cantt', ['Doors', 'Kitchen cabinets', 'Furniture repair'], 12, 2500, 'approved', 'available', 4.5],
  ['Arif Hussain', 'AC Technician', 'Peshawar', 'Saddar', ['AC service', 'Gas refill', 'Installation'], 7, 3000, 'approved', 'available', 4.7],
  ['Sohail Akhtar', 'Painter', 'Kohat', 'Hangu Road', ['Wall paint', 'Polish', 'Texture'], 4, 1000, 'approved', 'available', 3.9],
  ['Kamran Yousaf', 'Mechanic', 'Peshawar', 'Ring Road', ['Car engine', 'Bike repair'], 9, 1500, 'approved', 'available', 4.3],
  ['Zahid Mehmood', 'Mason', 'Kohat', 'KDA', ['Brick work', 'Plaster', 'Tiles'], 15, 2200, 'pending', 'available', 0],
  ['Tariq Jamil', 'Welder', 'Peshawar', 'Board Bazaar', ['Gates', 'Grills'], 3, 1300, 'pending', 'available', 0],
];

const emailFor = (name) => `${name.toLowerCase().replace(/\s+/g, '.')}@kaamly.pk`;

async function seed() {
  await connectDB();
  if (process.argv.includes('--reset')) {
    await Promise.all([User.deleteMany({}), Category.deleteMany({}), WorkerProfile.deleteMany({})]);
    console.log('Cleared users, categories and worker profiles');
  }

  const cats = {};
  for (const name of CATEGORIES) {
    cats[name] = await Category.findOneAndUpdate(
      { name }, { $setOnInsert: { name, isActive: true } }, { upsert: true, returnDocument: 'after' }
    );
  }

  const hash = await bcrypt.hash('password123', 10);
  const adminHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
  await User.updateOne(
    { email: process.env.ADMIN_EMAIL || 'admin@kaamly.pk' },
    { $setOnInsert: { name: 'Kaamly Admin', role: 'admin', passwordHash: adminHash, phone: '0300-0000000' } },
    { upsert: true }
  );
  await User.updateOne(
    { email: 'customer@kaamly.pk' },
    { $setOnInsert: { name: 'Demo Customer', role: 'customer', passwordHash: hash, phone: '0311-1111111' } },
    { upsert: true }
  );

  let i = 0;
  for (const [name, cat, city, area, skills, exp, charges, status, avail, rating] of WORKERS) {
    i += 1;
    const phone = `0333-00000${String(i).padStart(2, '0')}`;
    const user = await User.findOneAndUpdate(
      { email: emailFor(name) },
      { $setOnInsert: { name, role: 'worker', passwordHash: hash, phone } },
      { upsert: true, returnDocument: 'after' }
    );
    await WorkerProfile.updateOne(
      { user: user._id },
      {
        $setOnInsert: {
          user: user._id, category: cats[cat]._id, city, area, skills,
          experienceYears: exp, charges, status, availabilityStatus: avail,
          avgRating: rating, reviewCount: rating ? 5 + i : 0, contactPhone: phone,
          description: `${cat} with ${exp} years of experience in ${area}, ${city}.`,
        },
      },
      { upsert: true }
    );
  }

  console.log('Seed done.');
  console.log('  Admin:    admin@kaamly.pk / admin123');
  console.log('  Customer: customer@kaamly.pk / password123');
  console.log('  Workers:  e.g. imran.khan@kaamly.pk / password123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
