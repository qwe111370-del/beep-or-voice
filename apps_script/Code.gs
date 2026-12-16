/**
 * Beep or Voice 實驗：接收網頁送來的資料，寫進這份 Google 試算表。
 * 用法：在試算表「擴充功能 → Apps Script」貼上本檔，部署為「網頁應用程式」
 *       （執行身分：我；誰可以存取：所有人），把網址填進 index.html 的 CLOUD_URL。
 * 每筆資料以 row_id 為鍵：同一回合再次送出（例如補上偏好題答案）會覆寫原列，不會重複。
 */
const SHEET_NAME = 'data';
const MAX_ROWS_PER_POST = 100;
const MAX_FIELDS = 80;
const MAX_TEXT = 2000;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    const rows = Array.isArray(body.rows) ? body.rows.slice(0, MAX_ROWS_PER_POST) : [];
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    let header = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String) : [];
    if (!header.length) header = ['row_id', 'received_at'];
    rows.forEach(r => Object.keys(r).slice(0, MAX_FIELDS).forEach(k => {
      k = String(k).slice(0, 60);
      if (!header.includes(k)) header.push(k);
    }));
    sh.getRange(1, 1, 1, header.length).setValues([header]);
    sh.setFrozenRows(1);

    const last = sh.getLastRow();
    const ids = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(x => String(x[0])) : [];
    const now = new Date();
    let written = 0;
    rows.forEach(r => {
      if (!r || !r.row_id) return;
      const rec = Object.assign({}, r, { received_at: now });
      const vals = header.map(k => clean(rec[k]));
      const i = ids.indexOf(String(r.row_id));
      if (i >= 0) sh.getRange(i + 2, 1, 1, header.length).setValues([vals]);
      else { sh.appendRow(vals); ids.push(String(r.row_id)); }
      written++;
    });
    return out({ ok: true, n: written });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return out({ ok: true, msg: 'Beep or Voice endpoint is running' });
}

// 避免公式注入：以 = + - @ 開頭的文字前面加單引號，數字照原樣
function clean(v) {
  if (v === undefined || v === null) return '';
  if (v instanceof Date || typeof v === 'number' || typeof v === 'boolean') return v;
  let s = String(v).slice(0, MAX_TEXT);
  if (/^[=+\-@]/.test(s) && isNaN(Number(s))) s = "'" + s;
  return s;
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
