const LoiTuyChinh = require('../utils/loi_tuy_chinh');

const khongTimThay = (req, res, next) => {
  next(new LoiTuyChinh(`Khong tim thay duong dan ${req.originalUrl}`, 404));
};

const xuLyLoi = (err, req, res, next) => {
  let maTrangThai = err.statusCode || 500;
  let thongBao = err.message || 'Loi server';

  if (err.name === 'ValidationError') {
    maTrangThai = 400;
    thongBao = Object.values(err.errors).map(e => e.message).join(', ');
  }
  if (err.code === 11000) {
    maTrangThai = 400;
    thongBao = 'Du lieu bi trung: ' + Object.keys(err.keyValue).join(', ');
  }
  if (err.name === 'CastError') {
    maTrangThai = 400;
    thongBao = 'Gia tri khong hop le: ' + err.path;
  }
  if (err.type === 'entity.parse.failed') {
    maTrangThai = 400;
    thongBao = 'Du lieu JSON gui len khong hop le';
  }
  if (err.name === 'MulterError') {
    maTrangThai = 400;
    if (err.code === 'LIMIT_FILE_SIZE') thongBao = 'Anh vuot qua 2MB';
    else if (err.code === 'LIMIT_UNEXPECTED_FILE') thongBao = 'Toi da 5 anh, key phai la hinh_anh';
    else thongBao = 'Loi upload: ' + err.message;
  }

  res.status(maTrangThai).json({ success: false, message: thongBao });
};

module.exports = { khongTimThay, xuLyLoi };