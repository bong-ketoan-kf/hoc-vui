/**
 * Nhà mình học vui — nơi lưu kết quả học của các bé (Google Sheet)
 * Cách dùng: mở Google Sheet → Tiện ích mở rộng → Apps Script → dán toàn bộ file này → Lưu
 * → chạy hàm "setup" một lần → Triển khai → Tùy chọn triển khai mới → Ứng dụng web
 *   (Thực thi với tư cách: Tôi · Người có quyền truy cập: Bất kỳ ai) → chép link Web app.
 *
 * Trang tính được tạo:
 *  - Be      : danh sách bé + mã PIN (bố mẹ đổi PIN ngay trong trang này)
 *  - TienDo  : điểm cao nhất, số sao từng bài của mỗi bé (app tự ghi, không cần sửa)
 *  - LichSu  : mỗi lần bé làm xong một bài: thời gian, bài, số câu đúng, điểm, sao
 */
const SS = SpreadsheetApp.getActiveSpreadsheet();

function sh(name, header) {
  let s = SS.getSheetByName(name);
  if (!s) {
    s = SS.insertSheet(name);
    s.appendRow(header);
    s.getRange(1, 1, 1, header.length).setFontWeight('bold').setBackground('#ffc53d');
    s.setFrozenRows(1);
  }
  return s;
}

function setup() {
  const be = sh('Be', ['Mã bé', 'Tên', 'Lớp', 'PIN']);
  be.getRange('D:D').setNumberFormat('@'); // giữ PIN dạng chữ, không mất số 0 ở đầu
  if (be.getLastRow() < 2) {
    be.getRange(2, 1, 5, 4).setValues([
      ['bao', 'Bao', 1, '1111'],
      ['anh', 'Ánh', 1, '2222'],
      ['bee', 'Bee', 4, '3333'],
      ['mi', 'Mì', 4, '4444'],
      ['tom', 'Tôm', 1, '5555'],
    ]);
  }
  sh('TienDo', ['Mã bé', 'Dữ liệu', 'Cập nhật']);
  sh('LichSu', ['Thời gian', 'Mã bé', 'Tên', 'Bài', 'Số câu đúng', 'Tổng số câu', 'Điểm %', 'Sao']);
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function kidRow(id) {
  const v = sh('Be', ['Mã bé', 'Tên', 'Lớp', 'PIN']).getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]).trim() === id) return v[i];
  return null;
}

function pinOk(k, pin) {
  return k && String(k[3]).trim().padStart(4, '0') === String(pin);
}

function getData(id) {
  const v = sh('TienDo', ['Mã bé', 'Dữ liệu', 'Cập nhật']).getDataRange().getValues();
  for (let i = 1; i < v.length; i++) {
    if (v[i][0] === id) return { row: i + 1, data: JSON.parse(v[i][1] || '{}') };
  }
  return { row: 0, data: {} };
}

function doGet(e) {
  const p = e.parameter || {};
  try {
    if (p.a === 'sum') { // tổng sao của từng bé, hiện ở màn hình chọn bé
      const v = sh('TienDo', ['Mã bé', 'Dữ liệu', 'Cập nhật']).getDataRange().getValues();
      const sum = {};
      for (let i = 1; i < v.length; i++) {
        const d = JSON.parse(v[i][1] || '{}');
        sum[v[i][0]] = Object.values(d).reduce((a, x) => a + (x.stars || 0), 0);
      }
      return out({ ok: true, sum });
    }
    if (p.a === 'login') {
      const k = kidRow(p.kid);
      if (!k) return out({ ok: false, err: 'kid' });
      if (!pinOk(k, p.pin)) return out({ ok: false, err: 'pin' });
      return out({ ok: true, data: getData(p.kid).data });
    }
    return out({ ok: false, err: 'action' });
  } catch (x) {
    return out({ ok: false, err: String(x) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const b = JSON.parse(e.postData.contents);
    const k = kidRow(b.kid);
    if (!pinOk(k, b.pin)) return out({ ok: false, err: 'pin' });

    // Gộp: mỗi bài giữ điểm cao nhất và số sao cao nhất (không bao giờ làm mất kết quả cũ)
    const cur = getData(b.kid), m = cur.data;
    for (const key in (b.data || {})) {
      const n = b.data[key] || {}, o = m[key] || { best: 0, stars: 0 };
      m[key] = { best: Math.max(o.best || 0, n.best || 0), stars: Math.max(o.stars || 0, n.stars || 0) };
    }
    const s = sh('TienDo', ['Mã bé', 'Dữ liệu', 'Cập nhật']);
    if (cur.row) s.getRange(cur.row, 2, 1, 2).setValues([[JSON.stringify(m), new Date()]]);
    else s.appendRow([b.kid, JSON.stringify(m), new Date()]);

    if (b.log) {
      const L = b.log;
      sh('LichSu', ['Thời gian', 'Mã bé', 'Tên', 'Bài', 'Số câu đúng', 'Tổng số câu', 'Điểm %', 'Sao']).appendRow([new Date(), b.kid, k[1], L.bai, L.dung, L.tong, L.pct, L.sao]);
    }
    return out({ ok: true, data: m });
  } catch (x) {
    return out({ ok: false, err: String(x) });
  } finally {
    lock.releaseLock();
  }
}
