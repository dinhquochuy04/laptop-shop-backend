const CardDoHoa = require('../models/card_do_hoa');
const SanPham = require('../models/san_pham');
const taoCrud = require('../utils/crud_chung');

module.exports = taoCrud(CardDoHoa, {
  tenHienThi: 'card do hoa',
  truongChoPhep: ['ten', 'hang_san_xuat', 'dung_luong_vram_gb', 'trang_thai'],
  truongTimKiem: ['ten', 'hang_san_xuat'],
  truongLoc: ['hang_san_xuat'],
  rangBuoc: [{ Model: SanPham, truong: 'id_card_do_hoa', ten: 'san pham' }]
});