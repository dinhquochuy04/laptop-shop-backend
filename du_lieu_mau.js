require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const DanhMuc = require('./models/danh_muc_san_pham');
const ThuongHieu = require('./models/thuong_hieu');
const BoViXuLy = require('./models/bo_vi_xu_ly');
const CardDoHoa = require('./models/card_do_hoa');
const SanPham = require('./models/san_pham');
const User = require('./models/users');
const DonHang = require('./models/don_hang');
const DanhGia = require('./models/danh_gia_san_pham');

// Danh muc
const danhMuc = [
  { _id: 1, ten: 'Laptop văn phòng', mo_ta: 'Máy bền, ổn định, phù hợp làm việc hằng ngày' },
  { _id: 2, ten: 'Laptop học tập - sinh viên', mo_ta: 'Giá dễ chịu, đủ mạnh cho học online và làm bài tập' },
  { _id: 3, ten: 'Laptop đồ họa - kỹ thuật', mo_ta: 'Màn hình đẹp, cấu hình mạnh cho thiết kế, dựng hình' },
  { _id: 4, ten: 'Laptop gaming', mo_ta: 'Card đồ họa rời, tản nhiệt tốt cho game thủ' },
  { _id: 5, ten: 'Laptop mỏng nhẹ', mo_ta: 'Gọn nhẹ, pin trâu, tiện mang đi' },
  { _id: 6, ten: 'Laptop doanh nhân', mo_ta: 'Bảo mật tốt, thiết kế lịch lãm, bảo hành dài' }
];

// Thuong hieu
const thuongHieu = [
  { _id: 1, ten: 'ASUS', quoc_gia: 'Đài Loan', website_ho_tro: 'https://www.asus.com/support/' },
  { _id: 2, ten: 'Acer', quoc_gia: 'Đài Loan', website_ho_tro: 'https://www.acer.com/vn-vi/support' },
  { _id: 3, ten: 'Dell', quoc_gia: 'Mỹ', website_ho_tro: 'https://www.dell.com/support' },
  { _id: 4, ten: 'HP', quoc_gia: 'Mỹ', website_ho_tro: 'https://support.hp.com' },
  { _id: 5, ten: 'Lenovo', quoc_gia: 'Trung Quốc', website_ho_tro: 'https://support.lenovo.com' },
  { _id: 6, ten: 'MSI', quoc_gia: 'Đài Loan', website_ho_tro: 'https://www.msi.com/support' },
  { _id: 7, ten: 'LG', quoc_gia: 'Hàn Quốc', website_ho_tro: 'https://www.lg.com/vn/support' }
].map(t => ({ ...t, mo_ta: 'Thương hiệu ' + t.ten }));

// CPU: ten, hang, so nhan, so luong
const dsCpu = [
  ['Intel Core i3-1215U', 'Intel', 6, 8],
  ['Intel Core i5-1235U', 'Intel', 10, 12],
  ['Intel Core i5-13420H', 'Intel', 8, 12],
  ['Intel Core i7-1355U', 'Intel', 10, 12],
  ['Intel Core i7-13700H', 'Intel', 14, 20],
  ['Intel Core i9-13900H', 'Intel', 14, 20],
  ['AMD Ryzen 5 5500U', 'AMD', 6, 12],
  ['AMD Ryzen 5 7535HS', 'AMD', 6, 12],
  ['AMD Ryzen 7 7735HS', 'AMD', 8, 16],
  ['AMD Ryzen 9 7940HS', 'AMD', 8, 16]
];
const boViXuLy = dsCpu.map((c, i) => ({
  _id: i + 1, ten: c[0], hang_san_xuat: c[1], so_nhan: c[2], so_luong: c[3]
}));

// GPU: ten, hang, vram
const dsGpu = [
  ['Intel UHD Graphics', 'Intel', 0],
  ['Intel Iris Xe Graphics', 'Intel', 0],
  ['AMD Radeon Graphics', 'AMD', 0],
  ['NVIDIA GeForce MX550', 'NVIDIA', 2],
  ['NVIDIA GeForce RTX 2050', 'NVIDIA', 4],
  ['NVIDIA GeForce RTX 3050', 'NVIDIA', 6],
  ['NVIDIA GeForce RTX 4050', 'NVIDIA', 6],
  ['NVIDIA GeForce RTX 4060', 'NVIDIA', 8],
  ['NVIDIA GeForce RTX 4070', 'NVIDIA', 8],
  ['NVIDIA GeForce RTX 4080', 'NVIDIA', 12]
];
const cardDoHoa = dsGpu.map((g, i) => ({
  _id: i + 1, ten: g[0], hang_san_xuat: g[1], dung_luong_vram_gb: g[2]
}));

// San pham: ten, gia, gia km, ton, dm, thuong hieu, cpu, gpu, ram, ssd, man hinh, kg, hdh, bao hanh, noi bat
const dsLaptop = [
  ['ASUS Vivobook 15 X1504ZA', 11990000, 10990000, 25, 1, 1, 1, 1, 8, 256, 15.6, 1.7, 'Windows 11 Home', 24, false],
  ['Acer Aspire 3 A315-59', 11490000, 0, 30, 1, 2, 1, 1, 8, 256, 15.6, 1.7, 'Windows 11 Home', 12, false],
  ['Dell Inspiron 15 3520', 13990000, 12990000, 20, 1, 3, 2, 2, 8, 512, 15.6, 1.65, 'Windows 11 Home', 12, false],
  ['HP 15s-fq5xxx', 12990000, 0, 18, 1, 4, 2, 2, 8, 512, 15.6, 1.69, 'Windows 11 Home', 12, false],
  ['Lenovo IdeaPad Slim 3 15IAH8', 14490000, 13490000, 22, 2, 5, 3, 2, 16, 512, 15.6, 1.62, 'Windows 11 Home', 24, true],
  ['ASUS Vivobook Go 14 E1404FA', 12490000, 0, 15, 2, 1, 7, 3, 8, 512, 14, 1.4, 'Windows 11 Home', 24, false],
  ['Acer Aspire 5 A515-58', 15990000, 14990000, 17, 2, 2, 4, 4, 16, 512, 15.6, 1.77, 'Windows 11 Home', 12, false],
  ['HP Pavilion 14-dv2xxx', 16490000, 0, 12, 2, 4, 4, 2, 16, 512, 14, 1.41, 'Windows 11 Home', 12, false],
  ['Lenovo V15 G4 AMN', 10490000, 9990000, 28, 1, 5, 7, 3, 8, 256, 15.6, 1.68, 'Free DOS', 24, false],
  ['Dell Vostro 3520', 14990000, 0, 14, 6, 3, 3, 2, 16, 512, 15.6, 1.66, 'Windows 11 Home', 12, false],
  ['ASUS ExpertBook B1 B1402CVA', 16990000, 15990000, 10, 6, 1, 4, 2, 16, 512, 14, 1.5, 'Windows 11 Pro', 36, false],
  ['HP ProBook 450 G10', 21990000, 0, 8, 6, 4, 4, 2, 16, 512, 15.6, 1.79, 'Windows 11 Pro', 12, false],
  ['Lenovo ThinkPad E14 Gen 5', 22490000, 20990000, 9, 6, 5, 4, 2, 16, 512, 14, 1.41, 'Windows 11 Pro', 12, true],
  ['LG Gram 14 14Z90R', 29990000, 27990000, 7, 5, 7, 4, 2, 16, 512, 14, 0.999, 'Windows 11 Home', 12, true],
  ['LG Gram 16 16Z90R', 33990000, 0, 5, 5, 7, 4, 2, 16, 512, 16, 1.199, 'Windows 11 Home', 12, false],
  ['ASUS ROG Zephyrus G14 GA402XV', 49990000, 46990000, 5, 4, 1, 10, 8, 16, 1024, 14, 1.65, 'Windows 11 Home', 24, true],
  ['Acer Swift Go 14 SFG14-71', 21990000, 20490000, 11, 5, 2, 5, 2, 16, 512, 14, 1.32, 'Windows 11 Home', 12, false],
  ['Dell XPS 13 Plus 9320', 39990000, 0, 4, 5, 3, 4, 2, 16, 512, 13.4, 1.26, 'Windows 11 Home', 12, false],
  ['ASUS Vivobook Pro 15 OLED K6502', 27990000, 25990000, 10, 3, 1, 5, 6, 16, 512, 15.6, 1.8, 'Windows 11 Home', 24, true],
  ['Lenovo Yoga Pro 7 14IRH8', 32990000, 0, 6, 3, 5, 5, 7, 16, 1024, 14.5, 1.54, 'Windows 11 Home', 24, false],
  ['MSI Creator M16 B13VE', 37990000, 35990000, 5, 3, 6, 5, 7, 16, 1024, 16, 2.3, 'Windows 11 Home', 24, false],
  ['HP Envy 16-h1xxx', 41990000, 0, 4, 3, 4, 6, 8, 32, 1024, 16, 2.3, 'Windows 11 Home', 12, false],
  ['ASUS TUF Gaming F15 FX507ZC4', 22990000, 20990000, 20, 4, 1, 3, 6, 16, 512, 15.6, 2.2, 'Windows 11 Home', 24, true],
  ['Acer Nitro 5 Tiger AN515-58', 24990000, 22990000, 18, 4, 2, 3, 6, 8, 512, 15.6, 2.5, 'Windows 11 Home', 12, true],
  ['Lenovo LOQ 15APH8', 25990000, 0, 16, 4, 5, 8, 7, 16, 512, 15.6, 2.4, 'Windows 11 Home', 12, false],
  ['MSI Thin GF63 12UC', 18990000, 17490000, 24, 4, 6, 2, 5, 8, 512, 15.6, 1.86, 'Windows 11 Home', 12, false],
  ['Dell G15 5530', 29990000, 27990000, 10, 4, 3, 5, 7, 16, 512, 15.6, 2.57, 'Windows 11 Home', 12, false],
  ['HP Victus 16-s0xxx', 31990000, 0, 9, 4, 4, 9, 8, 16, 512, 16.1, 2.3, 'Windows 11 Home', 12, false],
  ['ASUS ROG Strix G16 G614JV', 42990000, 39990000, 6, 4, 1, 5, 9, 16, 1024, 16, 2.5, 'Windows 11 Home', 24, true],
  ['MSI Raider GE78 HX 13VH', 79990000, 74990000, 3, 4, 6, 6, 10, 32, 2048, 17, 3, 'Windows 11 Home', 24, true]
];
const sanPham = dsLaptop.map((r, i) => ({
  _id: i + 1,
  ten: r[0],
  mo_ta: `${r[0]}: ${dsCpu[r[6] - 1][0]}, ${dsGpu[r[7] - 1][0]}, RAM ${r[8]}GB, SSD ${r[9]}GB, màn hình ${r[10]} inch.`,
  gia: r[1],
  gia_khuyen_mai: r[2],
  so_luong_ton: r[3],
  hinh_anh: [],
  id_danh_muc: r[4],
  id_thuong_hieu: r[5],
  id_bo_vi_xu_ly: r[6],
  id_card_do_hoa: r[7],
  ram_gb: r[8],
  o_cung_gb: r[9],
  kich_thuoc_man_hinh_inch: r[10],
  khoi_luong_kg: r[11],
  he_dieu_hanh: r[12],
  thoi_gian_bao_hanh_thang: r[13],
  noi_bat: r[14]
}));

const chay = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Da ket noi, bat dau seed...');

  // Users
  const mkAdmin = await bcrypt.hash('Admin@123', 10);
  const mkKhach = await bcrypt.hash('123456', 10);
  const dsUser = [
    ['Quản trị viên', 'admin@laptopshop.vn', '0900000001', 'TP. Hồ Chí Minh', 'admin'],
    ['Nguyễn Văn An', 'an@example.com', '0900000002', 'Quận 1, TP. Hồ Chí Minh', 'khach_hang'],
    ['Trần Thị Bình', 'binh@example.com', '0900000003', 'Quận 3, TP. Hồ Chí Minh', 'khach_hang'],
    ['Lê Hoàng Cường', 'cuong@example.com', '0900000004', 'Thủ Đức, TP. Hồ Chí Minh', 'khach_hang'],
    ['Phạm Minh Dũng', 'dung@example.com', '0900000005', 'Biên Hòa, Đồng Nai', 'khach_hang'],
    ['Võ Thanh Hà', 'ha@example.com', '0900000006', 'Thủ Dầu Một, Bình Dương', 'khach_hang'],
    ['Đặng Quốc Khánh', 'khanh@example.com', '0900000007', 'Đà Lạt, Lâm Đồng', 'khach_hang'],
    ['Bùi Thu Lan', 'lan@example.com', '0900000008', 'Cần Thơ', 'khach_hang'],
    ['Hoàng Gia Minh', 'minh@example.com', '0900000009', 'Nha Trang, Khánh Hòa', 'khach_hang'],
    ['Ngô Bảo Ngọc', 'ngoc@example.com', '0900000010', 'Vũng Tàu', 'khach_hang']
  ];
  const users = dsUser.map((u, i) => ({
    _id: i + 1,
    ho_ten: u[0],
    email: u[1],
    mat_khau: u[4] === 'admin' ? mkAdmin : mkKhach,
    so_dien_thoai: u[2],
    dia_chi: u[3],
    vai_tro: u[4],
    gio_hang: []
  }));

  // Don hang (30)
  const dsTrangThai = ['hoan_thanh', 'hoan_thanh', 'dang_giao', 'cho_xac_nhan', 'hoan_thanh', 'da_huy'];
  const donHang = [];
  for (let i = 0; i < 30; i++) {
    const chon = [sanPham[(i * 7) % 30]];
    if (i % 3 === 0) chon.push(sanPham[(i * 11 + 3) % 30]);
    const soLuong = i % 4 === 0 ? 2 : 1;
    const ds = chon.map(sp => ({
      id_san_pham: sp._id,
      ten: sp.ten,
      gia: sp.gia_khuyen_mai > 0 ? sp.gia_khuyen_mai : sp.gia,
      so_luong: soLuong
    }));
    const user = users[1 + (i % 9)];
    const ngay = new Date(2026, 5 + (i % 6), 1 + ((i * 5) % 27));
    donHang.push({
      _id: i + 1,
      id_user: user._id,
      ds_san_pham: ds,
      tong_tien: ds.reduce((t, x) => t + x.gia * x.so_luong, 0),
      ten_nguoi_nhan: user.ho_ten,
      so_dien_thoai: user.so_dien_thoai,
      dia_chi_giao: user.dia_chi,
      phuong_thuc_thanh_toan: i % 2 === 0 ? 'cod' : 'chuyen_khoan',
      trang_thai: dsTrangThai[i % 6],
      ghi_chu: '',
      created_at: ngay,
      updated_at: ngay
    });
  }

  // Danh gia (30)
  const noiDung = [
    'Máy chạy mượt, đúng như mô tả.',
    'Giao hàng nhanh, đóng gói cẩn thận.',
    'Pin dùng được cả buổi, rất ưng.',
    'Màn hình đẹp, màu sắc ổn.',
    'Giá hợp lý so với cấu hình.',
    'Máy hơi nóng khi chơi game lâu.',
    'Nhân viên tư vấn nhiệt tình.',
    'Thiết kế gọn nhẹ, mang đi học tiện.',
    'Bàn phím gõ êm, touchpad mượt.',
    'Sẽ ủng hộ shop lần sau.'
  ];
  const soSao = [5, 4, 5, 3, 4, 5, 4, 2, 5, 4];
  const danhGia = [];
  for (let i = 0; i < 30; i++) {
    const ngay = new Date(2026, 6 + (i % 5), 1 + ((i * 3) % 27));
    danhGia.push({
      _id: i + 1,
      id_san_pham: ((i * 7) % 30) + 1,
      id_user: 2 + (i % 9),
      so_sao: soSao[i % 10],
      noi_dung: noiDung[i % 10],
      trang_thai: true,
      created_at: ngay,
      updated_at: ngay
    });
  }

  // Xoa du lieu cu
  await Promise.all([
    DanhMuc.deleteMany({}), ThuongHieu.deleteMany({}), BoViXuLy.deleteMany({}),
    CardDoHoa.deleteMany({}), SanPham.deleteMany({}), User.deleteMany({}),
    DonHang.deleteMany({}), DanhGia.deleteMany({})
  ]);

  // Them moi
  await DanhMuc.insertMany(danhMuc);
  await ThuongHieu.insertMany(thuongHieu);
  await BoViXuLy.insertMany(boViXuLy);
  await CardDoHoa.insertMany(cardDoHoa);
  await SanPham.insertMany(sanPham);
  await User.insertMany(users);
  await DonHang.collection.insertMany(donHang);
  await DanhGia.collection.insertMany(danhGia);

  console.log('Xong! So luong:');
  console.log('danh_muc_san_pham:', await DanhMuc.countDocuments());
  console.log('thuong_hieu:', await ThuongHieu.countDocuments());
  console.log('bo_vi_xu_ly:', await BoViXuLy.countDocuments());
  console.log('card_do_hoa:', await CardDoHoa.countDocuments());
  console.log('san_pham:', await SanPham.countDocuments());
  console.log('users:', await User.countDocuments());
  console.log('don_hang:', await DonHang.countDocuments());
  console.log('danh_gia_san_pham:', await DanhGia.countDocuments());

  await mongoose.disconnect();
};

chay().catch(err => {
  console.log('Loi seed:', err.message);
  process.exit(1);
});