const express = require('express');
const router = express.Router();
const c = require('../controllers/don_hang_controller');
const xacThuc = require('../middleware/xac_thuc');
const phanQuyen = require('../middleware/phan_quyen');

router.use(xacThuc);

router.post('/', c.taoDonHang);
router.get('/cua-toi', c.layDonCuaToi);
router.get('/', phanQuyen('admin'), c.layDanhSach);
router.get('/:id', c.layChiTiet);
router.patch('/:id/trang-thai', phanQuyen('admin'), c.capNhatTrangThai);
router.patch('/:id/huy', c.huyDon);

module.exports = router;