const express = require('express');
const router = express.Router();
const user = require('../controllers/user_controller');
const xacThuc = require('../middleware/xac_thuc');
const phanQuyen = require('../middleware/phan_quyen');

router.use(xacThuc, phanQuyen('admin'));

router.get('/', user.layDanhSach);
router.get('/:id', user.layChiTiet);
router.patch('/:id', user.capNhatUser);

module.exports = router;