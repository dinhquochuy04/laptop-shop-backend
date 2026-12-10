const express = require('express');
const router = express.Router();
const c = require('../controllers/gio_hang_controller');
const xacThuc = require('../middleware/xac_thuc');

router.use(xacThuc);

router.get('/', c.layGioHang);
router.post('/', c.themVaoGio);
router.put('/:id', c.capNhatSoLuong);
router.delete('/:id', c.xoaKhoiGio);
router.delete('/', c.lamRongGio);

module.exports = router;