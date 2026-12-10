const SanPham = require('../models/san_pham');
const User = require('../models/users');
const LoiTuyChinh = require('../utils/loi_tuy_chinh');
const batLoiAsync = require('../utils/bat_loi_async');

const taoKetQuaGio = async (userId) => {
  const user = await User.findById(userId).populate({
    path: 'gio_hang.id_san_pham',
    select: 'ten gia gia_khuyen_mai so_luong_ton hinh_anh trang_thai'
  });

  const ds = user.gio_hang
    .filter((m) => m.id_san_pham)
    .map((m) => {
      const sp = m.id_san_pham;
      const gia = sp.gia_khuyen_mai > 0 ? sp.gia_khuyen_mai : sp.gia;
      return {
        id_san_pham: sp._id,
        ten: sp.ten,
        hinh_anh: sp.hinh_anh[0] || '',
        gia,
        so_luong: m.so_luong,
        thanh_tien: gia * m.so_luong,
        so_luong_ton: sp.so_luong_ton,
        du_hang: sp.trang_thai && sp.so_luong_ton >= m.so_luong
      };
    });

  return {
    ds_san_pham: ds,
    tong_so_luong: ds.reduce((t, x) => t + x.so_luong, 0),
    tong_tien: ds.reduce((t, x) => t + x.thanh_tien, 0)
  };
};

const laySoLuong = (giaTri, macDinh) => {
  const n = giaTri === undefined ? macDinh : Number(giaTri);
  if (!Number.isInteger(n) || n < 1) {
    throw new LoiTuyChinh('so_luong phai la so nguyen >= 1', 400);
  }
  return n;
};

// Xem gio hang
exports.layGioHang = batLoiAsync(async (req, res) => {
  res.json({ success: true, data: await taoKetQuaGio(req.user._id) });
});

// Them san pham vao gio
exports.themVaoGio = batLoiAsync(async (req, res) => {
  const idSp = Number(req.body.id_san_pham);
  if (!Number.isInteger(idSp)) throw new LoiTuyChinh('id_san_pham khong hop le', 400);
  const soLuong = laySoLuong(req.body.so_luong, 1);

  const sp = await SanPham.findById(idSp);
  if (!sp || !sp.trang_thai) throw new LoiTuyChinh('Khong tim thay san pham', 404);

  const muc = req.user.gio_hang.find((m) => m.id_san_pham === idSp);
  const tongMoi = (muc ? muc.so_luong : 0) + soLuong;
  if (tongMoi > sp.so_luong_ton) {
    throw new LoiTuyChinh(`Chi con ${sp.so_luong_ton} may trong kho`, 400);
  }

  if (muc) muc.so_luong = tongMoi;
  else req.user.gio_hang.push({ id_san_pham: idSp, so_luong: soLuong });
  await req.user.save();

  res.json({ success: true, message: 'Da them vao gio hang', data: await taoKetQuaGio(req.user._id) });
});

// Cap nhat so luong
exports.capNhatSoLuong = batLoiAsync(async (req, res) => {
  const idSp = Number(req.params.id);
  const soLuong = laySoLuong(req.body.so_luong);

  const muc = req.user.gio_hang.find((m) => m.id_san_pham === idSp);
  if (!muc) throw new LoiTuyChinh('San pham nay khong co trong gio hang', 404);

  const sp = await SanPham.findById(idSp);
  if (!sp || !sp.trang_thai) throw new LoiTuyChinh('San pham khong con ban', 400);
  if (soLuong > sp.so_luong_ton) {
    throw new LoiTuyChinh(`Chi con ${sp.so_luong_ton} may trong kho`, 400);
  }

  muc.so_luong = soLuong;
  await req.user.save();
  res.json({ success: true, message: 'Cap nhat so luong thanh cong', data: await taoKetQuaGio(req.user._id) });
});

// Xoa 1 san pham khoi gio
exports.xoaKhoiGio = batLoiAsync(async (req, res) => {
  const idSp = Number(req.params.id);
  const truoc = req.user.gio_hang.length;

  req.user.gio_hang = req.user.gio_hang.filter((m) => m.id_san_pham !== idSp);
  if (req.user.gio_hang.length === truoc) {
    throw new LoiTuyChinh('San pham nay khong co trong gio hang', 404);
  }

  await req.user.save();
  res.json({ success: true, message: 'Da xoa khoi gio hang', data: await taoKetQuaGio(req.user._id) });
});

// Lam rong gio hang
exports.lamRongGio = batLoiAsync(async (req, res) => {
  req.user.gio_hang = [];
  await req.user.save();
  res.json({ success: true, message: 'Da lam rong gio hang' });
});