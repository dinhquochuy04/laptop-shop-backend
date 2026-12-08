class LoiTuyChinh extends Error {
  constructor(thongBao, maTrangThai) {
    super(thongBao);
    this.statusCode = maTrangThai;
  }
}

module.exports = LoiTuyChinh;