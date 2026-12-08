const LoiTuyChinh = require('../utils/loi_tuy_chinh');

const phanQuyen = (...dsVaiTro) => (req, res, next) => {
  if (!dsVaiTro.includes(req.user.vai_tro)) {
    return next(new LoiTuyChinh('Ban khong co quyen thuc hien chuc nang nay', 403));
  }
  next();
};

module.exports = phanQuyen;