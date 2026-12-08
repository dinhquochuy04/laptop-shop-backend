const mongoose = require('mongoose');

const thuongHieuSchema = new mongoose.Schema({
  _id: Number,
  ten: { type: String, required: true, trim: true },
  mo_ta: { type: String, default: '' },
  logo: { type: String, default: '' },
  quoc_gia: { type: String, default: '' },
  website_ho_tro: { type: String, default: '' },
  trang_thai: { type: Boolean, default: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('ThuongHieu', thuongHieuSchema, 'thuong_hieu');