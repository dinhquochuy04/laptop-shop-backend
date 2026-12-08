const LoiTuyChinh = require('./loi_tuy_chinh');
const batLoiAsync = require('./bat_loi_async');
const taoIdTiepTheo = require('./tao_id');
const { layPhanTrang, thoatRegex } = require('./phan_trang');

const taoCrud = (Model, tuyChon) => {
  const {
    tenHienThi,
    truongChoPhep,
    truongTimKiem = ['ten'],
    truongLoc = [],
    rangBuoc = []
  } = tuyChon;

  const laAdmin = (req) => req.user && req.user.vai_tro === 'admin';

  const layDanhSach = batLoiAsync(async (req, res) => {
    const { tu_khoa, trang_thai, sap_xep } = req.query;
    const { trang, gioiHan, boQua } = layPhanTrang(req.query);

    const loc = {};
    if (tu_khoa) {
      const re = new RegExp(thoatRegex(tu_khoa), 'i');
      loc.$or = truongTimKiem.map(t => ({ [t]: re }));
    }
    truongLoc.forEach(t => {
      if (req.query[t]) loc[t] = req.query[t];
    });

    if (!laAdmin(req)) {
      loc.trang_thai = true;
    } else if (trang_thai === 'true' || trang_thai === 'false') {
      loc.trang_thai = trang_thai === 'true';
    }

    const dsSapXep = ['_id', '-_id', 'ten', '-ten', 'created_at', '-created_at'];
    const sapXep = dsSapXep.includes(sap_xep) ? sap_xep : '_id';

    const tong = await Model.countDocuments(loc);
    const data = await Model.find(loc).sort(sapXep).skip(boQua).limit(gioiHan);

    res.json({
      success: true,
      tong,
      trang,
      gioi_han: gioiHan,
      tong_trang: Math.ceil(tong / gioiHan),
      data
    });
  });

  const layChiTiet = batLoiAsync(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc || (!laAdmin(req) && !doc.trang_thai)) {
      throw new LoiTuyChinh(`Khong tim thay ${tenHienThi}`, 404);
    }
    res.json({ success: true, data: doc });
  });

  const them = batLoiAsync(async (req, res) => {
    const duLieu = {};
    truongChoPhep.forEach(t => {
      if (req.body[t] !== undefined) duLieu[t] = req.body[t];
    });
    duLieu._id = await taoIdTiepTheo(Model);

    const moi = await Model.create(duLieu);
    res.status(201).json({ success: true, message: `Them ${tenHienThi} thanh cong`, data: moi });
  });

  const sua = batLoiAsync(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new LoiTuyChinh(`Khong tim thay ${tenHienThi}`, 404);

    truongChoPhep.forEach(t => {
      if (req.body[t] !== undefined) doc[t] = req.body[t];
    });
    await doc.save();

    res.json({ success: true, message: `Cap nhat ${tenHienThi} thanh cong`, data: doc });
  });

  const xoa = batLoiAsync(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new LoiTuyChinh(`Khong tim thay ${tenHienThi}`, 404);

    for (const rb of rangBuoc) {
      const dangDung = await rb.Model.exists({ [rb.truong]: doc._id });
      if (dangDung) {
        throw new LoiTuyChinh(
          `Dang co ${rb.ten} dung ${tenHienThi} nay, khong the xoa (co the doi trang_thai thanh false de an)`,
          400
        );
      }
    }

    await doc.deleteOne();
    res.json({ success: true, message: `Xoa ${tenHienThi} thanh cong` });
  });

  return { layDanhSach, layChiTiet, them, sua, xoa };
};

module.exports = taoCrud;