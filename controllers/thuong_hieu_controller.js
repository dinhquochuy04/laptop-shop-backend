const ThuongHieu = require('../models/thuong_hieu');
const SanPham = require('../models/san_pham');
const taoCrud = require('../utils/crud_chung');

module.exports = taoCrud(ThuongHieu, {
  tenHienThi: 'thuong hieu',
  truongChoPhep: ['ten', 'mo_ta', 'logo', 'quoc_gia', 'website_ho_tro', 'trang_thai'],
  truongLoc: ['quoc_gia'],
  rangBuoc: [{ Model: SanPham, truong: 'id_thuong_hieu', ten: 'san pham' }]
});