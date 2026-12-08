const mongoose = require('mongoose');

const ketNoiDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Da ket noi MongoDB Atlas');
  } catch (err) {
    console.log('Loi ket noi MongoDB:', err.message);
    process.exit(1);
  }
};

module.exports = ketNoiDB;