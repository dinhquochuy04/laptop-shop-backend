const DanhMuc = require('../models/danh_muc_san_pham');
const SanPham = require('../models/san_pham');
const taoCrud = require('../utils/crud_chung');

module.exports = taoCrud(DanhMuc, {
  tenHienThi: 'danh muc',
  truongChoPhep: ['ten', 'mo_ta', 'hinh_anh', 'trang_thai'],
  rangBuoc: [{ Model: SanPham, truong: 'id_danh_muc', ten: 'san pham' }]
});