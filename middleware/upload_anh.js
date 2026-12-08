const multer = require('multer');
const path = require('path');
const LoiTuyChinh = require('../utils/loi_tuy_chinh');

const luuTru = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const duoi = path.extname(file.originalname).toLowerCase();
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1000000) + duoi);
  }
});

const locFile = (req, file, cb) => {
  const choPhep = ['image/jpeg', 'image/png', 'image/webp'];
  if (choPhep.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new LoiTuyChinh('Chi cho phep anh jpg, png, webp', 400));
  }
};

module.exports = multer({
  storage: luuTru,
  fileFilter: locFile,
  limits: { fileSize: 2 * 1024 * 1024 }
});