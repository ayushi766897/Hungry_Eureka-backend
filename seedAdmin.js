import Admin from './models/Admin.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: 'admin@pixelaurastudio.com' });
    
    if (existingAdmin) {
      console.log('Admin already exists');
      process.exit(0);
    }
    
    // Create default admin
    const admin = new Admin({
      email: 'admin@pixelaurastudio.com',
      password: 'admin123', // This will be hashed automatically
      role: 'admin'
    });
    
    await admin.save();
    console.log('Admin created successfully');
    console.log('Email: admin@pixelaurastudio.com');
    console.log('Password: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();