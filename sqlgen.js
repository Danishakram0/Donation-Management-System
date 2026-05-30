// ===================================================
// SQL GENERATOR — Generates real T-SQL statements
// for every Add / Edit / Delete action in the UI.
// Copy them into SSMS and run to sync your database!
// ===================================================

const sqlLog = [];
let sqlFileHandle = null;

// Table → SQL Server table name & primary key mapping
const TABLE_META = {
  donors:          { table:'Donor',          pk:'Donor_Id' },
  organizations:   { table:'Organization',   pk:'Organ_Id' },
  admins:          { table:'Admin',          pk:'Admin_Id' },
  campaigns:       { table:'Campaign',       pk:'Campaign_Id' },
  donations:       { table:'Donation',       pk:'Donation_Id' },
  payments:        { table:'Payment',        pk:'Pay_Id' },
  transactions:    { table:'[Transaction]',  pk:'Trans_Id' },
  feedback:        { table:'Feedback',       pk:'Feedback_Id' },
  notifications:   { table:'Notification',   pk:'Not_Id' },
  beneficiaries:   { table:'Beneficiary',    pk:'Benef_Id' },
  reports:         { table:'Report',         pk:'Report_Id' },
  campaign_updates:{ table:'Campaign_Update',pk:'Update_Id' }
};

// Format a value for SQL (strings quoted, numbers raw)
function sqlVal(v) {
  if (v === null || v === undefined || v === '') return 'NULL';
  if (typeof v === 'number' || !isNaN(v)) return v;
  return `'${String(v).replace(/'/g,"''")}'`;
}

// Generate INSERT SQL
function genInsert(tableKey, row) {
  const meta = TABLE_META[tableKey]; if (!meta) return null;
  const cols = Object.keys(row).join(', ');
  const vals = Object.values(row).map(sqlVal).join(', ');
  return `INSERT INTO ${meta.table} (${cols})\nVALUES (${vals});`;
}

// Generate UPDATE SQL
function genUpdate(tableKey, row) {
  const meta = TABLE_META[tableKey]; if (!meta) return null;
  const setClauses = Object.entries(row)
    .filter(([k]) => k !== meta.pk)
    .map(([k, v]) => `    ${k} = ${sqlVal(v)}`)
    .join(',\n');
  return `UPDATE ${meta.table}\nSET\n${setClauses}\nWHERE ${meta.pk} = ${sqlVal(row[meta.pk])};`;
}

// Generate DELETE SQL
function genDelete(tableKey, pkVal) {
  const meta = TABLE_META[tableKey]; if (!meta) return null;
  return `DELETE FROM ${meta.table}\nWHERE ${meta.pk} = ${sqlVal(pkVal)};`;
}

// Add to log + render
function logSQL(type, tableKey, sql) {
  if (!sql) return;
  const now = new Date().toLocaleTimeString();
  sqlLog.unshift({ type, tableKey, sql, time: now });
  updateBadge();
  renderSQLLog();
  
  // DIRECT AUTO-SYNC: Append to local file if linked
  if (sqlFileHandle) {
    appendToSQLFile(sql, type, tableKey);
  }
}

async function linkSQLFile() {
  try {
    const [handle] = await window.showOpenFilePicker({
      types: [{ description: 'SQL Files', accept: { 'text/plain': ['.sql'] } }],
      multiple: false
    });
    sqlFileHandle = handle;
    
    // Test permission
    const opt = { mode: 'readwrite' };
    if (await handle.queryPermission(opt) !== 'granted') {
      if (await handle.requestPermission(opt) !== 'granted') {
        throw new Error('Write permission denied');
      }
    }
    
    document.getElementById('linkFileBtn').textContent = '✅ Linked: ' + handle.name;
    document.getElementById('linkFileBtn').classList.replace('btn-secondary', 'btn-success');
    showToast('Direct Sync Active: Changes will be saved to ' + handle.name);
  } catch (err) {
    console.error(err);
    if (err.name !== 'AbortError') showToast('Failed to link file: ' + err.message);
  }
}

async function appendToSQLFile(sql, type, table) {
  if (!sqlFileHandle) return;
  try {
    const writable = await sqlFileHandle.createWritable({ keepExistingData: true });
    const file = await sqlFileHandle.getFile();
    const size = file.size;
    
    const content = `\n\n-- [${new Date().toLocaleString()}] UI Action: ${type} on ${TABLE_META[table]?.table || table}\n${sql}`;
    
    await writable.write({ type: 'write', position: size, data: content });
    await writable.close();
  } catch (err) {
    console.error('Sync Error:', err);
    showToast('Auto-Sync Failed: ' + err.message);
  }
}

function updateBadge() {
  const badge = document.getElementById('sqlBadge');
  if (badge) badge.textContent = sqlLog.length;
}

function renderSQLLog() {
  const list = document.getElementById('sqlLogList');
  if (!list) return;
  if (sqlLog.length === 0) {
    list.innerHTML = '<div class="sql-empty">No SQL generated yet. Add, edit, or delete a record to see the SQL here.</div>';
    return;
  }
  list.innerHTML = sqlLog.map((entry, i) => `
    <div class="sql-entry">
      <div class="sql-entry-header">
        <div style="display:flex;align-items:center;gap:8px">
          <span class="sql-entry-type sql-type-${entry.type.toLowerCase()}">${entry.type}</span>
          <span style="font-size:12px;color:#94a3b8">${TABLE_META[entry.tableKey]?.table || entry.tableKey}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="sql-entry-time">${entry.time}</span>
          <button class="sql-entry-copy" onclick="copySingleSQL(${i})">Copy</button>
        </div>
      </div>
      <div class="sql-entry-code">${entry.sql}</div>
    </div>`).join('');
}

// Drawer controls
function toggleSQLLog() {
  document.getElementById('sqlDrawer').classList.toggle('open');
  document.getElementById('sqlBackdrop').classList.toggle('open');
}

function copyAllSQL() {
  const all = sqlLog.map(e => '-- ' + e.type + ' ' + (TABLE_META[e.tableKey]?.table||e.tableKey) + '\n' + e.sql).join('\n\n');
  navigator.clipboard.writeText(all).then(() => showToast('All SQL copied to clipboard!'));
}

function copySingleSQL(i) {
  navigator.clipboard.writeText(sqlLog[i].sql).then(() => showToast('SQL copied!'));
}

function clearSQLLog() {
  sqlLog.length = 0;
  updateBadge();
  renderSQLLog();
}

function exportSQL() {
  const content = [
    '-- =============================================',
    '-- Charity & Donation Management System',
    '-- Generated SQL — Run in SQL Server (SSMS)',
    '-- Exported: ' + new Date().toLocaleString(),
    '-- =============================================',
    '',
    ...sqlLog.map(e => '-- ' + e.type + ' on ' + (TABLE_META[e.tableKey]?.table||e.tableKey) + ' at ' + e.time + '\n' + e.sql)
  ].join('\n\n');

  const blob = new Blob([content], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = 'charity_db_changes.sql';
  a.click();
  URL.revokeObjectURL(url);
  showToast('SQL file downloaded!');
}

// ===== Hook into the app's insertRow / updateRow / deleteRow =====
// Override the data.js functions to also generate SQL

const _origInsert = insertRow;
const _origUpdate = updateRow;
const _origDelete = deleteRow;

insertRow = function(table, row) {
  _origInsert(table, row);
  logSQL('INSERT', table, genInsert(table, row));
};

updateRow = function(table, pkCol, pkVal, row) {
  _origUpdate(table, pkCol, pkVal, row);
  logSQL('UPDATE', table, genUpdate(table, row));
};

deleteRow = function(table, pkCol, pkVal) {
  _origDelete(table, pkCol, pkVal);
  logSQL('DELETE', table, genDelete(table, pkVal));
};
