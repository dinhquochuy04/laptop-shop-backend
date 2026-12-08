const mongoose = require('mongoose');

const cardDoHoaSchema = new mongoose.Schema({
  _id: Number,
  ten: { type: String, required: true, trim: true },
  hang_san_xuat: { type: String, required: true },
  dung_luong_vram_gb: { type: Number, default: 0, min: 0 },
  trang_thai: { type: Boolean, default: true }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('CardDoHoa', cardDoHoaSchema, 'card_do_hoa');