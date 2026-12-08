const API = '/api';
const SO_MOT_TRANG = 9;

const trangThai = { trang: 1, tuKhoa: '', danhMuc: '' };
let token = null;
let nguoiDung = null;

try {
  token = localStorage.getItem('token');
  nguoiDung = JSON.parse(localStorage.getItem('nguoi_dung'));
} catch (err) {
  token = null;
  nguoiDung = null;
}

const $ = (s) => document.querySelector(s);

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const tien = (n) => Number(n).toLocaleString('vi-VN') + ' ₫';

const bieuTuongLaptop = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/></svg>`;

async function goiApi(duongDan, tuyChon = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(API + duongDan, { ...tuyChon, headers });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.message || 'Loi ket noi server');
  return data;
}

let hhenGio;
function thongBao(noiDung) {
  const o = $('#thong-bao');
  o.textContent = noiDung;
  o.classList.add('thong-bao--hien');
  clearTimeout(henGio);
  henGio = setTimeout(() => o.classList.remove('thong-bao--hien'), 2600);
}

// ----- Bo loc -----
function dienSelect(sel, ds, macDinh) {
  $(sel).innerHTML = `<option value="">${macDinh}</option>` +
    ds.map((x) => `<option value="${x._id}">${esc(x.ten)}</option>`).join('');
}

function veChip(dsDanhMuc) {
  const tatCa = `<button class="chip ${trangThai.danhMuc === '' ? 'chip--bat' : ''}" data-hanh-dong="chip" data-id="">Tất cả</button>`;
  const cacChip = dsDanhMuc.map((dm) =>
    `<button class="chip ${String(dm._id) === trangThai.danhMuc ? 'chip--bat' : ''}" data-hanh-dong="chip" data-id="${dm._id}">${esc(dm.ten)}</button>`
  ).join('');
  $('#chip-danh-muc').innerHTML = tatCa + cacChip;
}

let dsDanhMucDaTai = [];

async function taiBoLoc() {
  const [dm, th, cpu, gpu] = await Promise.all([
    goiApi('/danh-muc?gioi_han=100'),
    goiApi('/thuong-hieu?gioi_han=100'),
    goiApi('/bo-vi-xu-ly?gioi_han=100'),
    goiApi('/card-do-hoa?gioi_han=100')
  ]);
  dsDanhMucDaTai = dm.data;
  veChip(dsDanhMucDaTai);
  dienSelect('#loc-thuong-hieu', th.data, 'Tất cả');
  dienSelect('#loc-cpu', cpu.data, 'Tất cả');
  dienSelect('#loc-gpu', gpu.data, 'Tất cả');
}

function taoQuery() {
  const p = new URLSearchParams();
  p.set('trang', trangThai.trang);
  p.set('gioi_han', SO_MOT_TRANG);

  const them = (khoa, giaTri) => { if (giaTri) p.set(khoa, giaTri); };
  them('tu_khoa', trangThai.tuKhoa);
  them('id_danh_muc', trangThai.danhMuc);
  them('id_thuong_hieu', $('#loc-thuong-hieu').value);
  them('id_bo_vi_xu_ly', $('#loc-cpu').value);
  them('id_card_do_hoa', $('#loc-gpu').value);
  them('ram_gb', $('#loc-ram').value);
  them('o_cung_gb', $('#loc-ssd').value);
  them('kich_thuoc_man_hinh_inch', $('#loc-man-hinh').value);
  them('sap_xep', $('#sap-xep').value);

  const gia = $('#loc-gia').value;
  if (gia) {
    const [min, max] = gia.split('-');
    them('gia_min', min);
    them('gia_max', max);
  }
  if ($('#loc-con-hang').checked) p.set('con_hang', 'true');
  return p.toString();
}

// ----- San pham -----
function theSanPham(sp) {
  const coKm = sp.gia_khuyen_mai > 0;
  const giaBan = coKm ? sp.gia_khuyen_mai : sp.gia;
  const giam = coKm ? Math.round((1 - sp.gia_khuyen_mai / sp.gia) * 100) : 0;
  const anh = sp.hinh_anh && sp.hinh_anh[0]
    ? `<img src="${esc(sp.hinh_anh[0])}" alt="${esc(sp.ten)}">`
    : bieuTuongLaptop;
  const cpu = sp.id_bo_vi_xu_ly ? sp.id_bo_vi_xu_ly.ten : '';
  const gpu = sp.id_card_do_hoa ? sp.id_card_do_hoa.ten : '';
  const hang = sp.id_thuong_hieu ? sp.id_thuong_hieu.ten : '';

  return `
    <article class="the">
      ${coKm ? `<span class="nhan nhan--giam">-${giam}%</span>` : ''}
      ${sp.noi_bat ? '<span class="nhan nhan--hot">Nổi bật</span>' : ''}
      <div class="the__anh">${anh}</div>
      <div class="the__than">
        <span class="the__hang">${esc(hang)}</span>
        <h3 class="the__ten">${esc(sp.ten)}</h3>
        <p class="the__cau-hinh">${esc(cpu)} · ${esc(gpu)}<br>${sp.ram_gb}GB RAM · ${sp.o_cung_gb}GB SSD · ${sp.kich_thuoc_man_hinh_inch}"</p>
        <div class="the__gia">
          <span class="gia-ban">${tien(giaBan)}</span>
          ${coKm ? `<span class="gia-cu">${tien(sp.gia)}</span>` : ''}
        </div>
        ${sp.so_luong_ton <= 0 ? '<span class="het-hang">Tạm hết hàng</span>' : ''}
        <button class="nut-vien the__nut" data-hanh-dong="xem-chi-tiet" data-id="${sp._id}">Xem chi tiết</button>
      </div>
    </article>`;
}

function vePhanTrang(trang, tongTrang) {
  const nav = $('#phan-trang');
  if (tongTrang <= 1) { nav.innerHTML = ''; return; }

  let html = `<button data-hanh-dong="sang-trang" data-trang="${trang - 1}" ${trang === 1 ? 'disabled' : ''}>‹</button>`;
  for (let i = 1; i <= tongTrang; i++) {
    if (tongTrang > 7 && i !== 1 && i !== tongTrang && Math.abs(i - trang) > 1) {
      if (Math.abs(i - trang) === 2) html += '<button disabled>…</button>';
      continue;
    }
    html += `<button class="${i === trang ? 'bat' : ''}" data-hanh-dong="sang-trang" data-trang="${i}">${i}</button>`;
  }
  html += `<button data-hanh-dong="sang-trang" data-trang="${trang + 1}" ${trang === tongTrang ? 'disabled' : ''}>›</button>`;
  nav.innerHTML = html;
}

async function taiSanPham() {
  $('#dem-ket-qua').textContent = 'Đang tải...';
  try {
    const kq = await goiApi('/san-pham?' + taoQuery());
    $('#dem-ket-qua').textContent = `Tìm thấy ${kq.tong} laptop`;
    $('#luoi').innerHTML = kq.data.length > 0
      ? kq.data.map(theSanPham).join('')
      : '<div class="trong">Không tìm thấy laptop phù hợp. Thử bỏ bớt bộ lọc nhé.</div>';
    vePhanTrang(kq.trang, kq.tong_trang);
  } catch (err) {
    $('#dem-ket-qua').textContent = '';
    $('#luoi').innerHTML = `<div class="trong">Không tải được dữ liệu: ${esc(err.message)}</div>`;
    $('#phan-trang').innerHTML = '';
  }
}

// ----- Chi tiet -----
async function moChiTiet(id) {
  const hop = $('#hop-chi-tiet');
  hop.innerHTML = '<div class="hop__noidung"><p>Đang tải...</p></div>';
  hop.showModal();

  try {
    const { data: sp } = await goiApi('/san-pham/' + id);
    const coKm = sp.gia_khuyen_mai > 0;
    const anh = sp.hinh_anh && sp.hinh_anh[0]
      ? `<img src="${esc(sp.hinh_anh[0])}" alt="${esc(sp.ten)}">`
      : bieuTuongLaptop;
    const cpu = sp.id_bo_vi_xu_ly;
    const gpu = sp.id_card_do_hoa;

    const dong = [
      ['Bộ vi xử lý', cpu ? `${cpu.ten} (${cpu.so_nhan} nhân, ${cpu.so_luong} luồng)` : '-'],
      ['Card đồ họa', gpu ? `${gpu.ten}${gpu.dung_luong_vram_gb ? ' ' + gpu.dung_luong_vram_gb + 'GB' : ''}` : '-'],
      ['RAM', sp.ram_gb + ' GB'],
      ['Ổ cứng SSD', sp.o_cung_gb >= 1024 ? (sp.o_cung_gb / 1024) + ' TB' : sp.o_cung_gb + ' GB'],
      ['Màn hình', sp.kich_thuoc_man_hinh_inch + ' inch'],
      ['Khối lượng', sp.khoi_luong_kg + ' kg'],
      ['Hệ điều hành', sp.he_dieu_hanh || '-'],
      ['Bảo hành', sp.thoi_gian_bao_hanh_thang + ' tháng'],
      ['Tình trạng', sp.so_luong_ton > 0 ? `Còn ${sp.so_luong_ton} máy` : 'Tạm hết hàng']
    ].map(([a, b]) => `<tr><td>${a}</td><td>${esc(b)}</td></tr>`).join('');

    hop.innerHTML = `
      <div class="hop__noidung">
        <button class="hop__dong" data-hanh-dong="dong">✕</button>
        <div class="ct">
          <div class="ct__anh">${anh}</div>
          <div>
            <h3>${esc(sp.ten)}</h3>
            <p class="ct__phu">${esc(sp.id_thuong_hieu ? sp.id_thuong_hieu.ten : '')} · ${esc(sp.id_danh_muc ? sp.id_danh_muc.ten : '')}</p>
            <div class="ct__gia the__gia">
              <span class="gia-ban">${tien(coKm ? sp.gia_khuyen_mai : sp.gia)}</span>
              ${coKm ? `<span class="gia-cu">${tien(sp.gia)}</span>` : ''}
            </div>
            <table class="bang">${dong}</table>
          </div>
        </div>
        <p class="ct__mo-ta">${esc(sp.mo_ta)}</p>
      </div>`;
  } catch (err) {
    hop.innerHTML = `<div class="hop__noidung"><button class="hop__dong" data-hanh-dong="dong">✕</button><p>${esc(err.message)}</p></div>`;
  }
}

// ----- Tai khoan -----
function veTaiKhoan() {
  const khu = $('#khu-tai-khoan');
  if (token && nguoiDung) {
    khu.innerHTML = `
      <span class="chao">Xin chào, ${esc(nguoiDung.ho_ten)}</span>
      <button class="nut-vien" data-hanh-dong="dang-xuat">Đăng xuất</button>`;
  } else {
    khu.innerHTML = '<button class="nut-chinh" data-hanh-dong="mo-dang-nhap">Đăng nhập</button>';
  }
}

function luuDangNhap(kq) {
  token = kq.token;
  nguoiDung = kq.data;
  try {
    localStorage.setItem('token', token);
    localStorage.setItem('nguoi_dung', JSON.stringify(nguoiDung));
  } catch (err) { /* bo qua */ }
  veTaiKhoan();
  $('#hop-dang-nhap').close();
  thongBao(kq.message);
}

async function guiForm(e, duongDan) {
  e.preventDefault();
  $('#loi-dang-nhap').textContent = '';
  const duLieu = Object.fromEntries(new FormData(e.target));
  try {
    const kq = await goiApi(duongDan, { method: 'POST', body: JSON.stringify(duLieu) });
    e.target.reset();
    luuDangNhap(kq);
    taiSanPham();
  } catch (err) {
    $('#loi-dang-nhap').textContent = err.message;
  }
}

function xoaLoc() {
  ['#loc-thuong-hieu', '#loc-cpu', '#loc-gpu', '#loc-ram', '#loc-ssd', '#loc-man-hinh', '#loc-gia', '#sap-xep']
    .forEach((s) => { $(s).value = ''; });
  $('#loc-con-hang').checked = false;
  $('#o-tim').value = '';
  trangThai.tuKhoa = '';
  trangThai.danhMuc = '';
  trangThai.trang = 1;
  veChip(dsDanhMucDaTai);
  taiSanPham();
}

// ----- Su kien -----
document.addEventListener('click', (e) => {
  const nut = e.target.closest('[data-hanh-dong]');
  if (nut) {
    const hanhDong = nut.dataset.hanhDong;

    if (hanhDong === 'xem-chi-tiet') moChiTiet(nut.dataset.id);
    if (hanhDong === 'dong') nut.closest('dialog').close();
    if (hanhDong === 'mo-dang-nhap') $('#hop-dang-nhap').showModal();
    if (hanhDong === 'xoa-loc') xoaLoc();

    if (hanhDong === 'dang-xuat') {
      token = null;
      nguoiDung = null;
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('nguoi_dung');
      } catch (err) { /* bo qua */ }
      veTaiKhoan();
      taiSanPham();
      thongBao('Đã đăng xuất');
    }

    if (hanhDong === 'chip') {
      trangThai.danhMuc = nut.dataset.id;
      trangThai.trang = 1;
      veChip(dsDanhMucDaTai);
      taiSanPham();
    }

    if (hanhDong === 'sang-trang') {
      trangThai.trang = Number(nut.dataset.trang);
      taiSanPham();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (hanhDong === 'chuyen-tab') {
      const dangNhap = nut.dataset.tab === 'dang-nhap';
      $('#form-dang-nhap').hidden = !dangNhap;
      $('#form-dang-ky').hidden = dangNhap;
      document.querySelectorAll('.tab__nut').forEach((n) => n.classList.toggle('tab__nut--bat', n === nut));
      $('#loi-dang-nhap').textContent = '';
    }
    return;
  }

  if (e.target.tagName === 'DIALOG') e.target.close();
});

$('#bo-loc').addEventListener('change', () => {
  trangThai.trang = 1;
  taiSanPham();
});

$('#sap-xep').addEventListener('change', () => {
  trangThai.trang = 1;
  taiSanPham();
});

$('#form-tim').addEventListener('submit', (e) => {
  e.preventDefault();
  trangThai.tuKhoa = $('#o-tim').value.trim();
  trangThai.trang = 1;
  taiSanPham();
});

$('#form-dang-nhap').addEventListener('submit', (e) => guiForm(e, '/auth/dang-nhap'));
$('#form-dang-ky').addEventListener('submit', (e) => guiForm(e, '/auth/dang-ky'));

// ----- Khoi dong -----
veTaiKhoan();
taiBoLoc().then(taiSanPham).catch((err) => {
  $('#luoi').innerHTML = `<div class="trong">Không tải được dữ liệu: ${esc(err.message)}</div>`;
});