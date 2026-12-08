const mongoose = require('mongoose');

const donHangSchema = new mongoose.Schema({
  _id: Number,
  id_user: { type: Number, ref: 'User', required: true },
  ds_san_pham: [{
    _id: false,
    id_san_pham: { type: Number, ref: 'SanPham' },
    ten: String,
    gia: Number,
    so_luong: Number
  }],
  tong_tien: { type: Number, required: true, min: 0 },
  ten_nguoi_nhan: { type: String, required: true },
  so_dien_thoai: { type: String, required: true },
  dia_chi_giao: { type: String, required: true },
  phuong_thuc_thanh_toan: { type: String, enum: ['cod', 'chuyen_khoan'], default: 'cod' },
  trang_thai: {
    type: String,
    enum: ['cho_xac_nhan', 'dang_giao', 'hoan_thanh', 'da_huy'],
    default: 'cho_xac_nhan'
  },
  ghi_chu: { type: String, default: '' }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('DonHang', donHangSchema, 'don_hang');