require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const ketNoiDB = require('./config/ket_noi_db');
const { khongTimThay, xuLyLoi } = require('./middleware/xu_ly_loi');

const authRouter = require('./routes/auth_router');
const userRouter = require('./routes/user_router');
const danhMucRouter = require('./routes/danh_muc_router');
const thuongHieuRouter = require('./routes/thuong_hieu_router');
const boViXuLyRouter = require('./routes/bo_vi_xu_ly_router');
const cardDoHoaRouter = require('./routes/card_do_hoa_router');
const sanPhamRouter = require('./routes/san_pham_router');
const gioHangRouter = require('./routes/gio_hang_router');
const donHangRouter = require('./routes/don_hang_router');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api', (req, res) => {
  res.json({ success: true, message: 'API website ban laptop dang chay' });
});

app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/danh-muc', danhMucRouter);
app.use('/api/thuong-hieu', thuongHieuRouter);
app.use('/api/bo-vi-xu-ly', boViXuLyRouter);
app.use('/api/card-do-hoa', cardDoHoaRouter);
app.use('/api/san-pham', sanPhamRouter);
app.use('/api/gio-hang', gioHangRouter);
app.use('/api/don-hang', donHangRouter);

app.use(khongTimThay);
app.use(xuLyLoi);

const PORT = process.env.PORT || 5000;
ketNoiDB().then(() => {
  app.listen(PORT, () => console.log(`Server chay tai http://localhost:${PORT}`));
});