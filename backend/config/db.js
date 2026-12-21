import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/cricpulse';
    
    // Set connection options
    const conn = await mongoose.connect(connStr);
    
    console.log(`📡 MongoDB Database Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    console.log('💡 Tip: Ensure MongoDB service is running locally, or configure MONGODB_URI in your environment.');
    // Do not crash the server in dev mode, print warning and continue with local mock fallbacks
  }
};

export default connectDB;
