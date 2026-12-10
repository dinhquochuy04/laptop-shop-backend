const DonHang = require('../models/don_hang');
const SanPham = require('../models/san_pham');
const LoiTuyChinh = require('../utils/loi_tuy_chinh');
const batLoiAsync = require('../utils/bat_loi_async');
const taoIdTiepTheo = require('../utils/tao_id');
const { layPhanTrang, thoatRegex } = require('../utils/phan_trang');
const { guiEmailDonHang } = require('../utils/gui_email');

const CHUYEN_TRANG_THAI = {
  cho_xac_nhan: ['dang_giao', 'da_huy'],
  dang_giao: ['hoan_thanh', 'da_huy'],
  hoan_thanh: [],
  da_huy: []
};

const laAdmin = (req) => req.user.vai_tro === 'admin';

const hoanKho = async (don) => {
  for (const m of don.ds_san_pham) {
    await SanPham.updateOne({ _id: m.id_san_pham }, { $inc: { so_luong_ton: m.so_luong } });
  }
};

const traDanhSach = async (req, res, loc, kemUser) => {
  const { trang, gioiHan, boQua } = layPhanTrang(req.query);
  const tong = await DonHang.countDocuments(loc);

  let truyVan = DonHang.find(loc).sort('-created_at -_id').skip(boQua).limit(gioiHan);
  if (kemUser) {
    truyVan = truyVan.populate({ path: 'id_user', select: 'ho_ten email so_dien_thoai' });
  }
  const data = await truyVan;

  res.json({
    success: true,
    tong,
    trang,
    gioi_han: gioiHan,
    tong_trang: Math.ceil(tong / gioiHan),
    data
  });
};

const kiemTraTrangThaiLoc = (trangThai) => {
  if (trangThai && !Object.keys(CHUYEN_TRANG_THAI).includes(trangThai)) {
    throw new LoiTuyChinh('trang_thai khong hop le', 400);
  }
};

// Tao don hang tu gio hang
exports.taoDonHang = batLoiAsync(async (req, res) => {
  const user = req.user;
  const { ghi_chu } = req.body;

  if (user.gio_hang.length === 0) throw new LoiTuyChinh('Gio hang dang trong', 400);

  const tenNguoiNhan = req.body.ten_nguoi_nhan || user.ho_ten;
  const soDienThoai = req.body.so_dien_thoai || user.so_dien_thoai;
  const diaChiGiao = req.body.dia_chi_giao || user.dia_chi;
  const phuongThuc = req.body.phuong_thuc_thanh_toan || 'cod';

  if (!soDienThoai || !diaChiGiao) {
    throw new LoiTuyChinh('Vui long nhap so_dien_thoai va dia_chi_giao', 400);
  }
  if (!['cod', 'chuyen_khoan'].includes(phuongThuc)) {
    throw new LoiTuyChinh('phuong_thuc_thanh_toan phai la cod hoac chuyen_khoan', 400);
  }

  const ds = [];
  for (const muc of user.gio_hang) {
    const sp = await SanPham.findById(muc.id_san_pham);
    if (!sp || !sp.trang_thai) {
      throw new LoiTuyChinh(`San pham so ${muc.id_san_pham} khong con ban, hay xoa khoi gio hang`, 400);
    }
    ds.push({
      id_san_pham: sp._id,
      ten: sp.ten,
      gia: sp.gia_khuyen_mai > 0 ? sp.gia_khuyen_mai : sp.gia,
      so_luong: muc.so_luong
    });
  }

  const daTru = [];
  let don;
  try {
    for (const m of ds) {
      const kq = await SanPham.findOneAndUpdate(
        { _id: m.id_san_pham, so_luong_ton: { $gte: m.so_luong } },
        { $inc: { so_luong_ton: -m.so_luong } }
      );
      if (!kq) throw new LoiTuyChinh(`${m.ten} khong du hang trong kho`, 400);
      daTru.push(m);
    }

    don = await DonHang.create({
      _id: await taoIdTiepTheo(DonHang),
      id_user: user._id,
      ds_san_pham: ds,
      tong_tien: ds.reduce((t, x) => t + x.gia * x.so_luong, 0),
      ten_nguoi_nhan: tenNguoiNhan,
      so_dien_thoai: soDienThoai,
      dia_chi_giao: diaChiGiao,
      phuong_thuc_thanh_toan: phuongThuc,
      ghi_chu: ghi_chu || ''
    });
  } catch (err) {
    for (const m of daTru) {
      await SanPham.updateOne({ _id: m.id_san_pham }, { $inc: { so_luong_ton: m.so_luong } });
    }
    throw err;
  }

  user.gio_hang = [];
  await user.save();

  guiEmailDonHang(user, don).catch((err) => console.log('Loi gui email:', err.message));

  res.status(201).json({ success: true, message: 'Dat hang thanh cong', data: don });
});

// Don hang cua toi
exports.layDonCuaToi = batLoiAsync(async (req, res) => {
  kiemTraTrangThaiLoc(req.query.trang_thai);
  const loc = { id_user: req.user._id };
  if (req.query.trang_thai) loc.trang_thai = req.query.trang_thai;
  await traDanhSach(req, res, loc, false);
});

// Tat ca don hang (admin)
exports.layDanhSach = batLoiAsync(async (req, res) => {
  const q = req.query;
  kiemTraTrangThaiLoc(q.trang_thai);

  const loc = {};
  if (q.trang_thai) loc.trang_thai = q.trang_thai;
  if (q.id_user) loc.id_user = Number(q.id_user);
  if (q.tu_khoa) {
    const re = new RegExp(thoatRegex(q.tu_khoa), 'i');
    loc.$or = [{ ten_nguoi_nhan: re }, { so_dien_thoai: re }];
  }
  if (q.tu_ngay || q.den_ngay) {
    loc.created_at = {};
    if (q.tu_ngay) {
      const d = new Date(q.tu_ngay);
      if (isNaN(d)) throw new LoiTuyChinh('tu_ngay khong hop le (dang YYYY-MM-DD)', 400);
      loc.created_at.$gte = d;
    }
    if (q.den_ngay) {
      const d = new Date(q.den_ngay);
      if (isNaN(d)) throw new LoiTuyChinh('den_ngay khong hop le (dang YYYY-MM-DD)', 400);
      d.setHours(23, 59, 59, 999);
      loc.created_at.$lte = d;
    }
  }

  await traDanhSach(req, res, loc, true);
});

// Chi tiet don hang
exports.layChiTiet = batLoiAsync(async (req, res) => {
  const don = await DonHang.findById(req.params.id);
  if (!don || (!laAdmin(req) && don.id_user !== req.user._id)) {
    throw new LoiTuyChinh('Khong tim thay don hang', 404);
  }
  if (laAdmin(req)) {
    await don.populate({ path: 'id_user', select: 'ho_ten email so_dien_thoai' });
  }
  res.json({ success: true, data: don });
});

// Admin doi trang thai
exports.capNhatTrangThai = batLoiAsync(async (req, res) => {
  const { trang_thai } = req.body;
  if (!Object.keys(CHUYEN_TRANG_THAI).includes(trang_thai)) {
    throw new LoiTuyChinh('trang_thai khong hop le', 400);
  }

  const don = await DonHang.findById(req.params.id);
  if (!don) throw new LoiTuyChinh('Khong tim thay don hang', 404);

  if (!CHUYEN_TRANG_THAI[don.trang_thai].includes(trang_thai)) {
    throw new LoiTuyChinh(`Khong the chuyen don tu ${don.trang_thai} sang ${trang_thai}`, 400);
  }

  const moi = await DonHang.findOneAndUpdate(
    { _id: don._id, trang_thai: don.trang_thai },
    { trang_thai },
    { new: true }
  );
  if (!moi) throw new LoiTuyChinh('Don hang vua duoc thay doi, hay tai lai', 400);

  if (trang_thai === 'da_huy') await hoanKho(moi);

  res.json({ success: true, message: 'Cap nhat trang thai don hang thanh cong', data: moi });
});

// Khach huy don (chi khi dang cho xac nhan)
exports.huyDon = batLoiAsync(async (req, res) => {
  const don = await DonHang.findById(req.params.id);
  if (!don || don.id_user !== req.user._id) {
    throw new LoiTuyChinh('Khong tim thay don hang', 404);
  }
  if (don.trang_thai !== 'cho_xac_nhan') {
    throw new LoiTuyChinh('Chi huy duoc don dang cho xac nhan', 400);
  }

  const moi = await DonHang.findOneAndUpdate(
    { _id: don._id, trang_thai: 'cho_xac_nhan' },
    { trang_thai: 'da_huy' },
    { new: true }
  );
  if (!moi) throw new LoiTuyChinh('Don hang vua duoc thay doi, hay tai lai', 400);

  await hoanKho(moi);
  res.json({ success: true, message: 'Huy don hang thanh cong', data: moi });
});