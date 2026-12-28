/**
 * دنج نو — دریافت سرنخ فرم تماس با Google Apps Script
 *
 * این فایل را در ویرایشگر Apps Script شیت مقصد بچسبانید و به‌صورت Web app
 * دیپلوی کنید. آدرس /exec خروجی، در فیلد action دو فرم سایت قرار می‌گیرد.
 *
 * ویژگی‌ها:
 *   - پذیرش JSON (حالت سایت) و form-urlencoded (حالت بدون جاوااسکریپت)
 *   - نرمال‌سازی ارقام فارسی و عربی در سمت سرور، علاوه بر سمت مرورگر
 *   - بررسی هانی‌پات و اعتبارسنجی حداقلی پیش از نوشتن در شیت
 *   - نوشتن یک ردیف در شیت و ارسال ایمیل با متن کامل پیام
 *   - قفل‌گذاری روی نوشتن تا دو ارسال همزمان ردیف را خراب نکند
 *
 * پیش از دیپلوی این دو مقدار را پر کنید.
 */

var CONFIG = {
  // اگر اسکریپت را از داخل خود شیت باز کرده‌اید خالی بگذارید.
  // اگر اسکریپت مستقل است، شناسه شیت را اینجا وارد کنید.
  SPREADSHEET_ID: '',
  SHEET_NAME: 'سرنخ‌ها',
  NOTIFY_EMAIL: 'YOUR_EMAIL@gmail.com',
  TIMEZONE: 'Asia/Tehran',
  MAX_MESSAGE_LENGTH: 2000,
  MAX_NAME_LENGTH: 120,
  MAX_EMAIL_LENGTH: 160
};

/* ---------- نقطه ورود ---------- */

/** باز کردن آدرس /exec در مرورگر باید «OK» نشان دهد؛ همین، تست سلامت دیپلوی است. */
function doGet() {
  return ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var payload = parsePayload_(e);

    // هانی‌پات: ربات تیک می‌زند، آدم نمی‌بیند. پاسخ موفق می‌دهیم تا ربات نفهمد.
    if (isFilled_(payload.botcheck)) {
      return respond_({ success: true, stored: false, duplicate: false, notified: false });
    }

    var lead = validate_(payload);
    if (lead.error) {
      return respond_({ success: false, message: lead.error });
    }

    lock.waitLock(15000);
    if (lead.submissionId && hasSubmissionId_(lead.submissionId)) {
      return respond_({ success: true, stored: false, duplicate: true, notified: false });
    }

    appendLead_(lead);
    var notified = false;
    try {
      notified = sendNotification_(lead);
    } catch (notificationError) {
      // ذخیرهٔ سرنخ موفق است؛ خطای اطلاع‌رسانی نباید کاربر را به ارسال مجدد و duplicate بکشاند.
      try { console.error('Notification failed after storage: ' + notificationError); } catch (ignoreNotification) {}
    }

    return respond_({ success: true, stored: true, notified: notified === true });
  } catch (err) {
    try { console.error('doPost failed: ' + err); } catch (ignore) {}
    return respond_({ success: false, message: 'خطا در ثبت درخواست' });
  } finally {
    try { lock.releaseLock(); } catch (ignoreLock) {}
  }
}

/* ---------- خواندن ورودی ---------- */

function parsePayload_(e) {
  var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '';
  var type = (e && e.postData && e.postData.type) ? e.postData.type : '';

  if (raw) {
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (notJson) {
      // بدنه JSON نیست، سراغ حالت فرم می‌رویم
    }
    if (type.indexOf('urlencoded') !== -1 || raw.indexOf('=') !== -1) {
      return parseFormEncoded_(raw);
    }
  }

  // حالت بدون جاوااسکریپت: پارامترها مستقیم می‌آیند
  if (e && e.parameter) return e.parameter;
  return {};
}

function parseFormEncoded_(raw) {
  var out = {};
  var pairs = String(raw).split('&');
  for (var i = 0; i < pairs.length; i++) {
    if (!pairs[i]) continue;
    var idx = pairs[i].indexOf('=');
    var key = idx === -1 ? pairs[i] : pairs[i].slice(0, idx);
    var value = idx === -1 ? '' : pairs[i].slice(idx + 1);
    out[decode_(key)] = decode_(value);
  }
  return out;
}

function decode_(s) {
  try {
    return decodeURIComponent(String(s).replace(/\+/g, ' '));
  } catch (err) {
    return String(s);
  }
}

/* ---------- اعتبارسنجی و نرمال‌سازی ---------- */

function toLatinDigits_(value) {
  var s = value == null ? '' : String(value);
  return s
    .replace(/[\u06F0-\u06F9]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x06F0 + 48); })
    .replace(/[\u0660-\u0669]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48); });
}

/* پاک‌سازی عمومی: ارقام را دست نمی‌زند تا متن پیام و نام کاربر عوض نشود */
function clean_(value, maxLength) {
  var s = String(value == null ? '' : value)
    .replace(/[\u200B-\u200F\u202A-\u202E]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (maxLength && s.length > maxLength) s = s.slice(0, maxLength);
  return s;
}

/* پاک‌سازی متن چندخطی: شکستن خطوط پیام حفظ می‌شود */
function cleanMultiline_(value, maxLength) {
  var s = String(value == null ? '' : value)
    .replace(/[\u200B-\u200F\u202A-\u202E]/g, '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(function (line) { return line.replace(/[ \t]+/g, ' ').trim(); })
    .filter(function (line, index, list) { return line !== '' || (index > 0 && list[index - 1] !== ''); })
    .join('\n')
    .trim();
  if (maxLength && s.length > maxLength) s = s.slice(0, maxLength);
  return s;
}

function isFilled_(value) {
  if (value === true) return true;
  var s = value == null ? '' : String(value).trim().toLowerCase();
  return s !== '' && s !== 'false' && s !== 'off' && s !== '0';
}

function validate_(payload) {
  var name = clean_(payload.name, CONFIG.MAX_NAME_LENGTH);
  var phone = toLatinDigits_(clean_(payload.phone, 40));
  var email = clean_(payload.email, CONFIG.MAX_EMAIL_LENGTH);
  var projectType = clean_(payload.projectType, 80);
  var preferredChannel = clean_(payload.preferredChannel, 40);
  var message = cleanMultiline_(payload.message, CONFIG.MAX_MESSAGE_LENGTH);
  var source = clean_(payload.source, 40);
  var submissionId = clean_(payload.submissionId, 100);

  var digits = phone.replace(/[^0-9]/g, '');

  if (name.length < 2) return { error: 'نام وارد نشده است.' };
  if (digits.length < 8) return { error: 'شماره تماس معتبر نیست.' };
  if (email && email.indexOf('@') === -1) return { error: 'ایمیل معتبر نیست.' };

  var lead = {
    timestamp: Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy/MM/dd HH:mm:ss'),
    name: name,
    phone: phone,
    phoneDigits: digits,
    email: email,
    projectType: projectType,
    preferredChannel: preferredChannel,
    message: message,
    source: source,
    submissionId: submissionId
  };

  // Direct form/no-JavaScript retries do not have a browser-generated ID.
  // Deduplicate an identical inquiry for the same Tehran day without blocking
  // a genuinely new inquiry on a later day. Explicit IDs always take priority.
  if (!lead.submissionId) lead.submissionId = legacySubmissionId_(lead);
  return lead;
}

function legacySubmissionId_(lead) {
  var parts = [
    lead.timestamp.slice(0, 10), lead.phoneDigits, lead.name, lead.email,
    lead.projectType, lead.preferredChannel, lead.message, lead.source
  ];
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, parts.join('\n'));
  return 'legacy-' + Utilities.base64Encode(digest);
}

/* ---------- ذخیره‌سازی ---------- */

function getSheet_() {
  var headers = ['تاریخ', 'نام', 'تلفن', 'ایمیل', 'نوع پروژه', 'روش تماس', 'توضیحات', 'منبع', 'شناسه ارسال'];
  var ss = CONFIG.SPREADSHEET_ID
    ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
    sheet.appendRow(headers);
    sheet.setRightToLeft(true);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setRightToLeft(true);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else if (sheet.getLastColumn() < headers.length) {
    // شیت‌های قدیمی هشت ستون دارند؛ ستون جدید فقط شناسهٔ ارسال را نگه می‌دارد.
    sheet.getRange(1, headers.length).setValue(headers[headers.length - 1]);
  }
  return sheet;
}

function appendLead_(lead) {
  getSheet_().appendRow([
    lead.timestamp,
    lead.name,
    lead.phone,
    lead.email,
    lead.projectType,
    lead.preferredChannel,
    lead.message,
    lead.source,
    lead.submissionId || ''
  ]);
}

function hasSubmissionId_(submissionId) {
  var sheet = getSheet_();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  var values = sheet.getRange(2, 9, lastRow - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]) === submissionId) return true;
  }
  return false;
}

/* ---------- ایمیل اطلاع‌رسانی ---------- */

function sendNotification_(lead) {
  if (!CONFIG.NOTIFY_EMAIL || CONFIG.NOTIFY_EMAIL.indexOf('YOUR_EMAIL') === 0) return false;

  var subject = 'درخواست مشاوره جدید' + (lead.name ? ': ' + lead.name : '');
  var rows = [
    ['نام', lead.name],
    ['تلفن', lead.phone],
    ['ایمیل', lead.email],
    ['نوع پروژه', lead.projectType],
    ['روش تماس ترجیحی', lead.preferredChannel],
    ['منبع', lead.source],
    ['تاریخ', lead.timestamp],
    ['توضیحات', lead.message]
  ];

  var html = '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;font-size:14px;line-height:1.9;color:#1b1c1a">'
    + '<p style="margin:0 0 12px">درخواست مشاوره جدیدی از سایت دنج نو ثبت شد.</p>'
    + '<table cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:620px">';

  for (var i = 0; i < rows.length; i++) {
    var label = rows[i][0];
    var value = rows[i][1] || '—';
    var isMessage = label === 'توضیحات';
    html += '<tr>'
      + '<td style="border:1px solid #dcdcd7;background:#f6f6f3;width:150px;vertical-align:top;font-weight:bold">' + escapeHtml_(label) + '</td>'
      + '<td style="border:1px solid #dcdcd7;vertical-align:top">' + escapeHtml_(value).replace(/\n/g, '<br>') + '</td>'
      + '</tr>';
  }

  html += '</table>'
    + '<p style="margin:16px 0 0;color:#6b6f68;font-size:12px">این ایمیل توسط اسکریپت فرم تماس سایت ارسال شده است.</p>'
    + '</div>';

  var options = {
    to: CONFIG.NOTIFY_EMAIL,
    subject: subject,
    htmlBody: html
  };
  if (lead.email && lead.email.indexOf('@') !== -1) {
    options.replyTo = lead.email;
  }
  MailApp.sendEmail(options);
  return true;
}

function escapeHtml_(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ---------- پاسخ ---------- */

function respond_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
