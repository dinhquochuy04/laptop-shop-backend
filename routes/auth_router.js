const express = require('express');
const router = express.Router();
const auth = require('../controllers/auth_controller');
const xacThuc = require('../middleware/xac_thuc');

router.post('/dang-ky', auth.dangKy);
router.post('/dang-nhap', auth.dangNhap);
router.post('/dang-xuat', xacThuc, auth.dangXuat);
router.get('/thong-tin', xacThuc, auth.xemThongTin);
router.put('/thong-tin', xacThuc, auth.capNhatThongTin);
router.put('/doi-mat-khau', xacThuc, auth.doiMatKhau);

module.exports = router;