const layPhanTrang = (query) => {
  const trang = Math.max(parseInt(query.trang) || 1, 1);
  const gioiHan = Math.min(Math.max(parseInt(query.gioi_han) || 10, 1), 100);
  return { trang, gioiHan, boQua: (trang - 1) * gioiHan };
};

const thoatRegex = (chuoi) => chuoi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = { layPhanTrang, thoatRegex };