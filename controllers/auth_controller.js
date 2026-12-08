const bcrypt = require('bcryptjs');
const User = require('../models/users');
const LoiTuyChinh = require('../utils/loi_tuy_chinh');
const batLoiAsync = require('../utils/bat_loi_async');
const taoToken = require('../utils/tao_token');
const taoIdTiepTheo = require('../utils/tao_id');

const boMatKhau = (user) => {
  const obj = user.toObject();
  delete obj.mat_khau;
  return obj;
};

// Dang ky
exports.dangKy = batLoiAsync(async (req, res) => {
  const { ho_ten, email, mat_khau, so_dien_thoai, dia_chi } = req.body;

  if (!ho_ten || !email || !mat_khau) {
    throw new LoiTuyChinh('Vui long nhap ho ten, email va mat khau', 400);
  }
  if (mat_khau.length < 6) {
    throw new LoiTuyChinh('Mat khau phai co it nhat 6 ky tu', 400);
  }

  const daCo = await User.findOne({ email: email.toLowerCase() });
  if (daCo) throw new LoiTuyChinh('Email da duoc su dung', 400);

  const user = await User.create({
    _id: await taoIdTiepTheo(User),
    ho_ten,
    email,
    mat_khau: await bcrypt.hash(mat_khau, 10),
    so_dien_thoai,
    dia_chi,
    vai_tro: 'khach_hang'
  });

  res.status(201).json({
    success: true,
    message: 'Dang ky thanh cong',
    token: taoToken(user._id),
    data: boMatKhau(user)
  });
});

// Dang nhap
exports.dangNhap = batLoiAsync(async (req, res) => {
  const { email, mat_khau } = req.body;
  if (!email || !mat_khau) {
    throw new LoiTuyChinh('Vui long nhap email va mat khau', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+mat_khau');
  if (!user || !(await bcrypt.compare(mat_khau, user.mat_khau))) {
    throw new LoiTuyChinh('Email hoac mat khau khong dung', 401);
  }
  if (!user.trang_thai) throw new LoiTuyChinh('Tai khoan da bi khoa', 403);

  res.json({
    success: true,
    message: 'Dang nhap thanh cong',
    token: taoToken(user._id),
    data: boMatKhau(user)
  });
});

// Dang xuat (JWT khong luu o server, client chi can xoa token)
exports.dangXuat = (req, res) => {
  res.json({ success: true, message: 'Dang xuat thanh cong, hay xoa token o phia client' });
};

// Xem thong tin ca nhan
exports.xemThongTin = (req, res) => {
  res.json({ success: true, data: req.user });
};

// Cap nhat thong tin ca nhan
exports.capNhatThongTin = batLoiAsync(async (req, res) => {
  const { ho_ten, so_dien_thoai, dia_chi } = req.body;
  const user = req.user;

  if (ho_ten !== undefined) user.ho_ten = ho_ten;
  if (so_dien_thoai !== undefined) user.so_dien_thoai = so_dien_thoai;
  if (dia_chi !== undefined) user.dia_chi = dia_chi;

  await user.save();
  res.json({ success: true, message: 'Cap nhat thanh cong', data: user });
});

// Doi mat khau
exports.doiMatKhau = batLoiAsync(async (req, res) => {
  const { mat_khau_cu, mat_khau_moi } = req.body;
  if (!mat_khau_cu || !mat_khau_moi) {
    throw new LoiTuyChinh('Vui long nhap mat khau cu va mat khau moi', 400);
  }
  if (mat_khau_moi.length < 6) {
    throw new LoiTuyChinh('Mat khau moi phai co it nhat 6 ky tu', 400);
  }

  const user = await User.findById(req.user._id).select('+mat_khau');
  if (!(await bcrypt.compare(mat_khau_cu, user.mat_khau))) {
    throw new LoiTuyChinh('Mat khau cu khong dung', 400);
  }

  user.mat_khau = await bcrypt.hash(mat_khau_moi, 10);
  await user.save();
  res.json({ success: true, message: 'Doi mat khau thanh cong' });
});