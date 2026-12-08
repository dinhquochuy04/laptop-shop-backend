const mongoose = require('mongoose');

const danhGiaSchema = new mongoose.Schema({
  _id: Number,
  id_san_pham: { type: Number, ref: 'SanPham', required: true },
  id_user: { type: Number, ref: 'User', required: true },
  so_sao: { type: Number, required: true, min: 1, max: 5 },
  noi_dung: { type: String, default: '' },
  trang_thai: { type: Boolean, default: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('DanhGiaSanPham', danhGiaSchema, 'danh_gia_san_pham');