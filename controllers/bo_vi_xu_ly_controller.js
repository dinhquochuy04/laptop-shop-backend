const BoViXuLy = require('../models/bo_vi_xu_ly');
const SanPham = require('../models/san_pham');
const taoCrud = require('../utils/crud_chung');

module.exports = taoCrud(BoViXuLy, {
  tenHienThi: 'bo vi xu ly',
  truongChoPhep: ['ten', 'hang_san_xuat', 'so_nhan', 'so_luong', 'trang_thai'],
  truongTimKiem: ['ten', 'hang_san_xuat'],
  truongLoc: ['hang_san_xuat'],
  rangBuoc: [{ Model: SanPham, truong: 'id_bo_vi_xu_ly', ten: 'san pham' }]
});