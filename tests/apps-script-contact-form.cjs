const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');

const source = fs.readFileSync(path.resolve(__dirname, '../scripts/apps-script/contact-form.gs'), 'utf8');

function harness({ mailError = false } = {}) {
  const rows = [];
  const emails = [];
  const errors = [];
  const sheet = {
    appendRow(row) { rows.push([...row]); },
    getLastRow() { return rows.length; },
    getLastColumn() { return rows.reduce((max, row) => Math.max(max, row.length), 0); },
    setRightToLeft() {},
    setFrozenRows() {},
    getRange(row, column, rowCount = 1, columnCount = 1) {
      return {
        setFontWeight() {},
        setValue(value) {
          while (rows.length < row) rows.push([]);
          while (rows[row - 1].length < column) rows[row - 1].push('');
          rows[row - 1][column - 1] = value;
        },
        getValue() { return rows[row - 1]?.[column - 1] || ''; },
        getValues() {
          return Array.from({ length: rowCount }, (_, r) =>
            Array.from({ length: columnCount }, (_, c) => rows[row + r - 1]?.[column + c - 1] || ''));
        },
      };
    },
  };
  const spreadsheet = {
    getSheetByName(name) { return name === 'سرنخ‌ها' ? sheet : null; },
    insertSheet() { return sheet; },
  };
  const context = {
    console: { error(message) { errors.push(String(message)); } },
    LockService: { getScriptLock() { return { waitLock() {}, releaseLock() {} }; } },
    SpreadsheetApp: {
      openById() { return spreadsheet; },
      getActiveSpreadsheet() { return spreadsheet; },
    },
    MailApp: {
      sendEmail(options) {
        if (mailError) throw new Error('mock mail unavailable');
        emails.push(options);
      },
    },
    ContentService: {
      MimeType: { JSON: 'JSON', TEXT: 'TEXT' },
      createTextOutput(body) {
        return { body, setMimeType(type) { this.mimeType = type; return this; } };
      },
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA-256' },
      formatDate() { return '2026/12/27 12:00:00'; },
      computeDigest(algorithm, value) {
        assert.equal(algorithm, 'SHA-256');
        return [...crypto.createHash('sha256').update(String(value)).digest()];
      },
      base64Encode(bytes) { return Buffer.from(bytes).toString('base64'); },
    },
  };
  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'contact-form.gs' });
  context.CONFIG.SPREADSHEET_ID = 'mock-sheet';
  context.CONFIG.NOTIFY_EMAIL = 'notify@example.com';

  return {
    rows,
    emails,
    errors,
    post(payload) {
      const output = context.doPost({
        postData: { contents: JSON.stringify(payload), type: 'text/plain' },
        parameter: {},
      });
      return JSON.parse(output.body);
    },
  };
}

function lead(submissionId = 'retry-1') {
  return {
    name: 'نمونهٔ آزمایشی',
    phone: '۰۹۱۲۱۲۳۴۵۶۷',
    email: 'person@example.com',
    projectType: 'kitchen',
    preferredChannel: 'phone',
    message: 'پیام آزمایشی',
    source: 'home',
    submissionId,
  };
}

{
  const h = harness();
  const first = h.post(lead());
  assert.equal(first.success, true);
  assert.equal(first.stored, true);
  assert.equal(first.notified, true);
  assert.equal(h.rows.length, 2);
  assert.equal(h.rows[1][8], 'retry-1');
  assert.equal(h.rows[1][2], '09121234567');
  assert.equal(h.emails.length, 1);

  const duplicate = h.post(lead());
  assert.equal(duplicate.success, true);
  assert.equal(duplicate.stored, false);
  assert.equal(duplicate.duplicate, true);
  assert.equal(duplicate.notified, false);
  assert.equal(h.rows.length, 2, 'duplicate must not append another lead');
  assert.equal(h.emails.length, 1, 'duplicate must not send another email');
}

{
  const h = harness({ mailError: true });
  const result = h.post(lead('stored-before-mail-error'));
  assert.equal(result.success, true);
  assert.equal(result.stored, true);
  assert.equal(result.notified, false);
  assert.equal(h.rows.length, 2, 'lead remains stored when notification fails');
  assert.equal(h.emails.length, 0);
  assert(h.errors.some(message => message.includes('Notification failed after storage')));
}

{
  const h = harness();
  const withoutId = lead();
  delete withoutId.submissionId;
  const first = h.post(withoutId);
  assert.equal(first.success, true);
  assert.equal(first.stored, true);
  assert.match(h.rows[1][8], /^legacy-/);
  const duplicate = h.post(withoutId);
  assert.equal(duplicate.duplicate, true);
  assert.equal(h.rows.length, 2, 'same-day no-ID retry must be deduplicated');
  assert.equal(h.emails.length, 1);
}

{
  const h = harness();
  const result = h.post({ ...lead('invalid'), name: '' });
  assert.equal(result.success, false);
  assert.equal(h.rows.filter(row => row.length > 1).length, 0, 'invalid lead must not be stored');
  assert.equal(h.emails.length, 0);
}

{
  const h = harness();
  const result = h.post({ ...lead('honeypot'), botcheck: 'on' });
  assert.equal(result.success, true);
  assert.equal(result.stored, false);
  assert.equal(h.rows.filter(row => row.length > 1).length, 0);
  assert.equal(h.emails.length, 0);
}

console.log('Apps Script contact-form mocks passed: storage, deduplication, validation, honeypot, and notification failure.');
