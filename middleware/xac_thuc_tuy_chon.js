const jwt = require('jsonwebtoken');
const User = require('../models/users');
const batLoiAsync = require('../utils/bat_loi_async');

const xacThucTuyChon = batLoiAsync(async (req, res, next) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      const giaiMa = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
      const user = await User.findById(giaiMa.id);
      if (user && user.trang_thai) req.user = user;
    } catch (err) {
      // token sai thi coi nhu khach
    }
  }
  next();
});

module.exports = xacThucTuyChon;