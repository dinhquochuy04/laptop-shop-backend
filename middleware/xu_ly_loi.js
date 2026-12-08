const LoiTuyChinh = require('../utils/loi_tuy_chinh');

const khongTimThay = (req, res, next) => {
  next(new LoiTuyChinh(`Khong tim thay duong dan ${req.originalUrl}`, 404));
};

const xuLyLoi = (err, req, res, next) => {
  const maTrangThai = err.statusCode || 500;
  res.status(maTrangThai).json({
    success: false,
    message: err.message || 'Loi server'
  });
};

module.exports = { khongTimThay, xuLyLoi };