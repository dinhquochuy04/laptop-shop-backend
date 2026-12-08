const express = require('express');
const router = express.Router();
const c = require('../controllers/thuong_hieu_controller'); 
const xacThuc = require('../middleware/xac_thuc');
const xacThucTuyChon = require('../middleware/xac_thuc_tuy_chon');
const phanQuyen = require('../middleware/phan_quyen');

router.get('/', xacThucTuyChon, c.layDanhSach);
router.get('/:id', xacThucTuyChon, c.layChiTiet);
router.post('/', xacThuc, phanQuyen('admin'), c.them);
router.put('/:id', xacThuc, phanQuyen('admin'), c.sua);
router.delete('/:id', xacThuc, phanQuyen('admin'), c.xoa);

module.exports = router;