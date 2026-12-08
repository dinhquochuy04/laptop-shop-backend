const fs = require('fs');
const path = require('path');
const SanPham = require('../models/san_pham');
const DanhMuc = require('../models/danh_muc_san_pham');
const ThuongHieu = require('../models/thuong_hieu');
const BoViXuLy = require('../models/bo_vi_xu_ly');
const CardDoHoa = require('../models/card_do_hoa');
const DonHang = require('../models/don_hang');
const LoiTuyChinh = require('../utils/loi_tuy_chinh');
const batLoiAsync = require('../utils/bat_loi_async');
const taoIdTiepTheo = require('../utils/tao_id');
const { layPhanTrang, thoatRegex } = require('../utils/phan_trang');

const truongChoPhep = [
  'ten', 'mo_ta', 'gia', 'gia_khuyen_mai', 'so_luong_ton',
  'id_danh_muc', 'id_thuong_hieu', 'id_bo_vi_xu_ly', 'id_card_do_hoa',
  'ram_gb', 'o_cung_gb', 'kich_thuoc_man_hinh_inch', 'khoi_luong_kg',
  'he_dieu_hanh', 'thoi_gian_bao_hanh_thang', 'noi_bat', 'trang_thai'
];

const thongTinLienKet = [
  { path: 'id_danh_muc', select: 'ten' },
  { path: 'id_thuong_hieu', select: 'ten quoc_gia' },
  { path: 'id_bo_vi_xu_ly', select: 'ten hang_san_xuat so_nhan so_luong' },
  { path: 'id_card_do_hoa', select: 'ten hang_san_xuat dung_luong_vram_gb' }
];

const laAdmin = (req) => req.user && req.user.vai_tro === 'admin';

const layMang = (giaTri) => String(giaTri).split(',').map(Number).filter(n => !isNaN(n));

const xoaFile = (duongDan) => {
  const tenFile = path.basename(duongDan);
  fs.unlink(path.join(__dirname, '..', 'uploads', tenFile), () => {});
};

const kiemTraLienKet = async (duLieu) => {
  const ds = [
    ['id_danh_muc', DanhMuc, 'danh muc'],
    ['id_thuong_hieu', ThuongHieu, 'thuong hieu'],
    ['id_bo_vi_xu_ly', BoViXuLy, 'bo vi xu ly'],
    ['id_card_do_hoa', CardDoHoa, 'card do hoa']
  ];
  for (const [truong, Model, ten] of ds) {
    if (duLieu[truong] !== undefined) {
      const co = await Model.exists({ _id: duLieu[truong] });
      if (!co) throw new LoiTuyChinh(`Khong tim thay ${ten} co id ${duLieu[truong]}`, 400);
    }
  }
};

const kiemTraGia = (sp) => {
  if (sp.gia_khuyen_mai > 0 && sp.gia_khuyen_mai > sp.gia) {
    throw new LoiTuyChinh('Gia khuyen mai khong duoc lon hon gia goc', 400);
  }
};

// Danh sach: tim kiem, loc, sap xep, phan trang
exports.layDanhSach = batLoiAsync(async (req, res) => {
  const q = req.query;
  const { trang, gioiHan, boQua } = layPhanTrang(q);
  const loc = {};

  if (q.tu_khoa) loc.ten = new RegExp(thoatRegex(q.tu_khoa), 'i');

  const truongLocSo = [
    'id_danh_muc', 'id_thuong_hieu', 'id_bo_vi_xu_ly', 'id_card_do_hoa',
    'ram_gb', 'o_cung_gb', 'kich_thuoc_man_hinh_inch'
  ];
  truongLocSo.forEach(t => {
    if (q[t]) {
      const mang = layMang(q[t]);
      if (mang.length > 0) loc[t] = { $in: mang };
    }
  });

  if (q.he_dieu_hanh) loc.he_dieu_hanh = new RegExp(thoatRegex(q.he_dieu_hanh), 'i');

  if (q.gia_min || q.gia_max) {
    loc.gia = {};
    if (q.gia_min) loc.gia.$gte = Number(q.gia_min);
    if (q.gia_max) loc.gia.$lte = Number(q.gia_max);
  }

  if (q.noi_bat === 'true' || q.noi_bat === 'false') loc.noi_bat = q.noi_bat === 'true';
  if (q.con_hang === 'true') loc.so_luong_ton = { $gt: 0 };

  if (!laAdmin(req)) {
    loc.trang_thai = true;
  } else if (q.trang_thai === 'true' || q.trang_thai === 'false') {
    loc.trang_thai = q.trang_thai === 'true';
  }

  const dsSapXep = [
    '_id', 'gia', '-gia', 'ten', '-ten', 'ram_gb', '-ram_gb', 'created_at', '-created_at'
  ];
  const sapXep = dsSapXep.includes(q.sap_xep) ? q.sap_xep : '_id';

  const tong = await SanPham.countDocuments(loc);
  const data = await SanPham.find(loc)
    .populate(thongTinLienKet)
    .sort(sapXep)
    .skip(boQua)
    .limit(gioiHan);

  res.json({
    success: true,
    tong,
    trang,
    gioi_han: gioiHan,
    tong_trang: Math.ceil(tong / gioiHan),
    data
  });
});

// Chi tiet
exports.layChiTiet = batLoiAsync(async (req, res) => {
  const sp = await SanPham.findById(req.params.id).populate(thongTinLienKet);
  if (!sp || (!laAdmin(req) && !sp.trang_thai)) {
    throw new LoiTuyChinh('Khong tim thay san pham', 404);
  }
  res.json({ success: true, data: sp });
});

// Them (admin)
exports.them = batLoiAsync(async (req, res) => {
  const duLieu = {};
  truongChoPhep.forEach(t => {
    if (req.body[t] !== undefined) duLieu[t] = req.body[t];
  });

  await kiemTraLienKet(duLieu);
  kiemTraGia(duLieu);
  duLieu._id = await taoIdTiepTheo(SanPham);

  const moi = await SanPham.create(duLieu);
  res.status(201).json({ success: true, message: 'Them san pham thanh cong', data: moi });
});

// Sua (admin)
exports.sua = batLoiAsync(async (req, res) => {
  const sp = await SanPham.findById(req.params.id);
  if (!sp) throw new LoiTuyChinh('Khong tim thay san pham', 404);

  const duLieu = {};
  truongChoPhep.forEach(t => {
    if (req.body[t] !== undefined) duLieu[t] = req.body[t];
  });

  await kiemTraLienKet(duLieu);
  sp.set(duLieu);
  kiemTraGia(sp);
  await sp.save();

  res.json({ success: true, message: 'Cap nhat san pham thanh cong', data: sp });
});

// Xoa (admin)
exports.xoa = batLoiAsync(async (req, res) => {
  const sp = await SanPham.findById(req.params.id);
  if (!sp) throw new LoiTuyChinh('Khong tim thay san pham', 404);

  const daBan = await DonHang.exists({ 'ds_san_pham.id_san_pham': sp._id });
  if (daBan) {
    throw new LoiTuyChinh(
      'San pham da co trong don hang, khong the xoa (hay doi trang_thai thanh false de an)',
      400
    );
  }

  sp.hinh_anh.forEach(xoaFile);
  await sp.deleteOne();
  res.json({ success: true, message: 'Xoa san pham thanh cong' });
});

// Cap nhat ton kho (admin)
exports.capNhatTonKho = batLoiAsync(async (req, res) => {
  const soLuong = Number(req.body.so_luong_ton);
  if (!Number.isInteger(soLuong) || soLuong < 0) {
    throw new LoiTuyChinh('so_luong_ton phai la so nguyen >= 0', 400);
  }

  const sp = await SanPham.findById(req.params.id);
  if (!sp) throw new LoiTuyChinh('Khong tim thay san pham', 404);

  sp.so_luong_ton = soLuong;
  await sp.save();
  res.json({ success: true, message: 'Cap nhat ton kho thanh cong', data: sp });
});

// Danh dau noi bat (admin)
exports.capNhatNoiBat = batLoiAsync(async (req, res) => {
  if (typeof req.body.noi_bat !== 'boolean') {
    throw new LoiTuyChinh('noi_bat phai la true hoac false', 400);
  }

  const sp = await SanPham.findById(req.params.id);
  if (!sp) throw new LoiTuyChinh('Khong tim thay san pham', 404);

  sp.noi_bat = req.body.noi_bat;
  await sp.save();
  res.json({ success: true, message: 'Cap nhat san pham noi bat thanh cong', data: sp });
});

// Upload hinh anh (admin)
exports.themHinhAnh = batLoiAsync(async (req, res) => {
  const files = req.files || [];
  if (files.length === 0) throw new LoiTuyChinh('Chua chon anh, hay dung key hinh_anh', 400);

  const duongDanMoi = files.map(f => '/uploads/' + f.filename);
  const sp = await SanPham.findById(req.params.id);

  if (!sp) {
    duongDanMoi.forEach(xoaFile);
    throw new LoiTuyChinh('Khong tim thay san pham', 404);
  }
  if (sp.hinh_anh.length + duongDanMoi.length > 5) {
    duongDanMoi.forEach(xoaFile);
    throw new LoiTuyChinh('Moi san pham chi co toi da 5 anh', 400);
  }

  sp.hinh_anh.push(...duongDanMoi);
  await sp.save();
  res.json({ success: true, message: 'Upload anh thanh cong', data: sp });
});

// Xoa hinh anh (admin)
exports.xoaHinhAnh = batLoiAsync(async (req, res) => {
  const { hinh_anh } = req.body;
  const sp = await SanPham.findById(req.params.id);
  if (!sp) throw new LoiTuyChinh('Khong tim thay san pham', 404);

  if (!hinh_anh || !sp.hinh_anh.includes(hinh_anh)) {
    throw new LoiTuyChinh('Anh nay khong thuoc san pham', 400);
  }

  sp.hinh_anh = sp.hinh_anh.filter(a => a !== hinh_anh);
  await sp.save();
  xoaFile(hinh_anh);
  res.json({ success: true, message: 'Xoa anh thanh cong', data: sp });
});