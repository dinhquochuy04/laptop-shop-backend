const mongoose = require('mongoose');

const sanPhamSchema = new mongoose.Schema({
  _id: Number,
  ten: { type: String, required: true, trim: true },
  mo_ta: { type: String, default: '' },
  gia: { type: Number, required: true, min: 0 },
  gia_khuyen_mai: { type: Number, default: 0, min: 0 },
  so_luong_ton: { type: Number, default: 0, min: 0 },
  hinh_anh: { type: [String], default: [] },
  id_danh_muc: { type: Number, ref: 'DanhMucSanPham', required: true },
  id_thuong_hieu: { type: Number, ref: 'ThuongHieu', required: true },
  id_bo_vi_xu_ly: { type: Number, ref: 'BoViXuLy', required: true },
  id_card_do_hoa: { type: Number, ref: 'CardDoHoa', required: true },
  ram_gb: { type: Number, required: true, min: 1 },
  o_cung_gb: { type: Number, required: true, min: 1 },
  kich_thuoc_man_hinh_inch: { type: Number, required: true },
  khoi_luong_kg: { type: Number, default: 0 },
  he_dieu_hanh: { type: String, default: '' },
  thoi_gian_bao_hanh_thang: { type: Number, default: 12 },
  noi_bat: { type: Boolean, default: false },
  trang_thai: { type: Boolean, default: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('SanPham', sanPhamSchema, 'san_pham');