// Script to seed default categories
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from '../models/Category.js';

dotenv.config();

const categories = [
  { name: 'Fiction', description: 'Livres de fiction' },
  { name: 'Non-Fiction', description: 'Livres non-fictionnels' },
  { name: 'Science', description: 'Livres scientifiques' },
  { name: 'Histoire', description: 'Livres historiques' },
  { name: 'Technologie', description: 'Livres sur la technologie' },
  { name: 'Jeunesse', description: 'Livres pour la jeunesse' },
  { name: 'Romance', description: 'Livres romantiques' },
  { name: 'Thriller', description: 'Livres de suspense et thriller' },
  { name: 'Biographie', description: 'Biographies et autobiographies' },
  { name: 'Philosophie', description: 'Livres de philosophie' }
];

const seedCategories = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Clear existing categories (optional - comment out if you want to keep existing)
    // await Category.deleteMany({});
    // console.log('Cleared existing categories');

    // Insert categories
    for (const category of categories) {
      const existing = await Category.findOne({ name: category.name });
      if (!existing) {
        await Category.create(category);
        console.log(`✓ Created category: ${category.name}`);
      } else {
        console.log(`- Category already exists: ${category.name}`);
      }
    }

    console.log('\n✅ Categories seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding categories:', error);
    process.exit(1);
  }
};

seedCategories();
