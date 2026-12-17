const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Mongoose 8 / MongoDB Node driver 4+ no longer use the legacy parser
    // options. Passing them only produces deprecation warnings.
    const conn = await mongoose.connect(
      process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/deepshield'
    );
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
