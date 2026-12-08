const express = require('express');
const router = express.Router();
const c = require('../controllers/san_pham_controller');
const xacThuc = require('../middleware/xac_thuc');
const xacThucTuyChon = require('../middleware/xac_thuc_tuy_chon');
const phanQuyen = require('../middleware/phan_quyen');
const uploadAnh = require('../middleware/upload_anh');

const admin = [xacThuc, phanQuyen('admin')];

router.get('/', xacThucTuyChon, c.layDanhSach);
router.get('/:id', xacThucTuyChon, c.layChiTiet);

router.post('/', admin, c.them);
router.put('/:id', admin, c.sua);
router.delete('/:id', admin, c.xoa);

router.patch('/:id/ton-kho', admin, c.capNhatTonKho);
router.patch('/:id/noi-bat', admin, c.capNhatNoiBat);
router.post('/:id/hinh-anh', admin, uploadAnh.array('hinh_anh', 5), c.themHinhAnh);
router.delete('/:id/hinh-anh', admin, c.xoaHinhAnh);

module.exports = router;