const nodemailer = require('nodemailer');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const tien = (n) => Number(n).toLocaleString('vi-VN') + ' đ';

const taoTransporter = () => {
  const port = Number(process.env.EMAIL_PORT) || 465;
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });
};

exports.guiEmailDonHang = async (user, don) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('Chua cau hinh EMAIL_USER / EMAIL_PASS, bo qua gui email');
    return;
  }

  const dong = don.ds_san_pham.map((m) => `
    <tr>
      <td style="padding:6px 8px;border-bottom:1px solid #eee">${esc(m.ten)}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:center">${m.so_luong}</td>
      <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right">${tien(m.gia * m.so_luong)}</td>
    </tr>`).join('');

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto">
      <h2 style="color:#5b4bff">Cảm ơn bạn đã đặt hàng tại LapNest</h2>
      <p>Xin chào ${esc(user.ho_ten)}, đơn hàng <b>#${don._id}</b> của bạn đã được ghi nhận.</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr style="background:#ece9ff">
          <th style="padding:8px;text-align:left">Sản phẩm</th>
          <th style="padding:8px">SL</th>
          <th style="padding:8px;text-align:right">Thành tiền</th>
        </tr>
        ${dong}
      </table>
      <p style="text-align:right;font-size:16px">Tổng tiền: <b style="color:#5b4bff">${tien(don.tong_tien)}</b></p>
      <p>Người nhận: ${esc(don.ten_nguoi_nhan)} - ${esc(don.so_dien_thoai)}<br>
      Địa chỉ giao: ${esc(don.dia_chi_giao)}<br>
      Thanh toán: ${don.phuong_thuc_thanh_toan === 'cod' ? 'Thanh toán khi nhận hàng' : 'Chuyển khoản'}</p>
    </div>`;

  await taoTransporter().sendMail({
    from: `"LapNest" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: `Xác nhận đơn hàng #${don._id}`,
    html
  });
  console.log('Da gui email don hang', don._id, 'toi', user.email);
};