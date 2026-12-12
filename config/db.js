const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGO_URI (or MONGODB_URI) environment variable is not defined');
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to Database');
  } catch (err) {
    console.error('Failed to Connect With MongoDB:', err.message);
    throw err;
  }
};

module.exports = connectDB;
