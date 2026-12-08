const mongoose = require('mongoose');

const danhMucSchema = new mongoose.Schema({
  _id: Number,
  ten: { type: String, required: true, trim: true },
  mo_ta: { type: String, default: '' },
  hinh_anh: { type: String, default: '' },
  trang_thai: { type: Boolean, default: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('DanhMucSanPham', danhMucSchema, 'danh_muc_san_pham');