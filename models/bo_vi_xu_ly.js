const mongoose = require('mongoose');

const boViXuLySchema = new mongoose.Schema({
  _id: Number,
  ten: { type: String, required: true, trim: true },
  hang_san_xuat: { type: String, required: true },
  so_nhan: { type: Number, required: true, min: 1 },
  so_luong: { type: Number, required: true, min: 1 },
  trang_thai: { type: Boolean, default: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('BoViXuLy', boViXuLySchema, 'bo_vi_xu_ly');