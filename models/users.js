const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  _id: Number,
  ho_ten: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  mat_khau: { type: String, required: true, select: false },
  so_dien_thoai: { type: String, default: '' },
  dia_chi: { type: String, default: '' },
  hinh_anh: { type: String, default: '' },
  vai_tro: { type: String, enum: ['admin', 'khach_hang'], default: 'khach_hang' },
  trang_thai: { type: Boolean, default: true },
  gio_hang: [{
    _id: false,
    id_san_pham: { type: Number, ref: 'SanPham' },
    so_luong: { type: Number, min: 1 }
  }]
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('User', userSchema, 'users');