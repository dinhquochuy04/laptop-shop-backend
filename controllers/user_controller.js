const User = require('../models/users');
const LoiTuyChinh = require('../utils/loi_tuy_chinh');
const batLoiAsync = require('../utils/bat_loi_async');
const { layPhanTrang, thoatRegex } = require('../utils/phan_trang');

// Danh sach user (admin)
exports.layDanhSach = batLoiAsync(async (req, res) => {
  const { tu_khoa, vai_tro, trang_thai, sap_xep } = req.query;
  const { trang, gioiHan, boQua } = layPhanTrang(req.query);

  const loc = {};
  if (tu_khoa) {
    const re = new RegExp(thoatRegex(tu_khoa), 'i');
    loc.$or = [{ ho_ten: re }, { email: re }];
  }
  if (vai_tro) loc.vai_tro = vai_tro;
  if (trang_thai === 'true' || trang_thai === 'false') loc.trang_thai = trang_thai === 'true';

  const dsSapXep = ['ho_ten', '-ho_ten', 'created_at', '-created_at'];
  const sapXep = dsSapXep.includes(sap_xep) ? sap_xep : '-created_at';

  const tong = await User.countDocuments(loc);
  const data = await User.find(loc).sort(sapXep).skip(boQua).limit(gioiHan);

  res.json({
    success: true,
    tong,
    trang,
    gioi_han: gioiHan,
    tong_trang: Math.ceil(tong / gioiHan),
    data
  });
});

// Chi tiet user (admin)
exports.layChiTiet = batLoiAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new LoiTuyChinh('Khong tim thay nguoi dung', 404);
  res.json({ success: true, data: user });
});

// Khoa/mo tai khoan, doi vai tro (admin)
exports.capNhatUser = batLoiAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new LoiTuyChinh('Khong tim thay nguoi dung', 404);

  const { trang_thai, vai_tro } = req.body;

  if (user._id === req.user._id) {
    throw new LoiTuyChinh('Khong the tu thay doi trang thai hoac vai tro cua chinh minh', 400);
  }
  if (trang_thai !== undefined) user.trang_thai = trang_thai;
  if (vai_tro !== undefined) {
    if (!['admin', 'khach_hang'].includes(vai_tro)) {
      throw new LoiTuyChinh('Vai tro khong hop le', 400);
    }
    user.vai_tro = vai_tro;
  }

  await user.save();
  res.json({ success: true, message: 'Cap nhat nguoi dung thanh cong', data: user });
});