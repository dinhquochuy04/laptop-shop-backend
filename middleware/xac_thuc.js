const jwt = require('jsonwebtoken');
const User = require('../models/users');
const LoiTuyChinh = require('../utils/loi_tuy_chinh');
const batLoiAsync = require('../utils/bat_loi_async');

const xacThuc = batLoiAsync(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new LoiTuyChinh('Ban chua dang nhap', 401);
  }

  const token = header.split(' ')[1];
  let giaiMa;
  try {
    giaiMa = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new LoiTuyChinh('Token khong hop le hoac da het han', 401);
  }

  const user = await User.findById(giaiMa.id);
  if (!user) throw new LoiTuyChinh('Tai khoan khong ton tai', 401);
  if (!user.trang_thai) throw new LoiTuyChinh('Tai khoan da bi khoa', 403);

  req.user = user;
  next();
});

module.exports = xacThuc;