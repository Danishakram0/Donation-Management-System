// ========== INIT ==========
let modalMode = '', modalTable = '', modalPK = null;
let ratingSelected = 0;
let charts = {};

function stars(n) {
  let s = '';
  for(let i=1;i<=5;i++) s += `<span style="color:${i<=n?'#fbbf24':'#334155'}">${i<=n?'&#9733;':'&#9734;'}</span>`;
  return s;
}

window.onload = () => {
  initDB();
  updateTopbarDate();
  showPage('dashboard');
};

function updateTopbarDate() {
  const el = document.getElementById('topbarDate');
  if (el) el.textContent = new Date().toLocaleDateString('en-PK',{weekday:'short',year:'numeric',month:'short',day:'numeric'});
}

// ========== NAVIGATION ==========
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const el = document.getElementById('page-' + page);
  if (el) el.classList.add('active');
  const nav = document.querySelector(`[data-page="${page}"]`);
  if (nav) nav.classList.add('active');
  const titles = {
    dashboard:'Dashboard', donors:'Donors', organizations:'Organizations',
    campaigns:'Campaigns', donations:'Donations', payments:'Payments',
    transactions:'Transactions', feedback:'Feedback', notifications:'Notifications',
    beneficiaries:'Beneficiaries', reports:'Reports', campaign_updates:'Campaign Updates',
    analytics:'Analytics & SQL Features', admin:'Admin & Audit Logs'
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;

  const renders = {
    dashboard: renderDashboard, donors: renderDonors, organizations: renderOrganizations,
    campaigns: renderCampaigns, donations: renderDonations, payments: renderPayments,
    transactions: renderTransactions, feedback: renderFeedback, notifications: renderNotifications,
    beneficiaries: renderBeneficiaries, reports: renderReports,
    campaign_updates: renderCampaignUpdates, analytics: renderAnalytics, admin: () => { renderAdmins(); renderAuditLog(); }
  };
  if (renders[page]) renders[page]();
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ========== TOAST ==========
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ========== MODAL ==========
function openModal(title, bodyHTML, mode, table, pk=null) {
  modalMode = mode; modalTable = table; modalPK = pk;
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHTML;
  document.getElementById('modalOverlay').classList.add('open');
}
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  ratingSelected = 0;
}
function saveModal() {
  if (modalMode === 'delete') { confirmDelete(); return; }
  const form = document.getElementById('modalForm');
  if (!form) return;
  const data = {};
  form.querySelectorAll('[name]').forEach(el => {
    data[el.name] = el.type === 'number' ? parseFloat(el.value) : el.value;
  });
  if (modalMode === 'add') {
    insertRow(modalTable, data);
    // Trigger simulation: if donation inserted, update campaign collected_amount
    if (modalTable === 'donations') triggerInsertDonation(data);
    showToast('✅ Record added successfully!');
  } else {
    updateRow(modalTable, modalPK.col, modalPK.val, data);
    if (modalTable === 'donations') triggerUpdateDonation();
    showToast('✏️ Record updated successfully!');
  }
  closeModal();
  const renders = {
    donors:renderDonors, organizations:renderOrganizations, campaigns:renderCampaigns,
    donations:renderDonations, payments:renderPayments, transactions:renderTransactions,
    feedback:renderFeedback, notifications:renderNotifications, beneficiaries:renderBeneficiaries,
    reports:renderReports, campaign_updates:renderCampaignUpdates, admins:renderAdmins
  };
  if (renders[modalTable]) renders[modalTable]();
}
function confirmDelete() {
  deleteRow(modalTable, modalPK.col, modalPK.val);
  showToast('🗑️ Record deleted!');
  closeModal();
  showPage(modalTable === 'admins' ? 'admin' : modalTable);
}

// SQL Trigger simulation
function triggerInsertDonation(d) {
  const camps = getTable('campaigns');
  const camp = camps.find(c => c.Campaign_Id === d.Campaign_Id);
  if (camp) {
    camp.collected_amount = (parseFloat(camp.collected_amount)||0) + parseFloat(d.Amount);
    setTable('campaigns', camps);
  }
  showToast('🔔 Trigger: New Donation Added Successfully!');
}
function triggerUpdateDonation() {
  showToast('🔔 Trigger: Donation Record Updated');
}

// ========== DASHBOARD ==========
function renderDashboard() {
  const donors    = getTable('donors');
  const donations = getTable('donations');
  const campaigns = getTable('campaigns');
  const payments  = getTable('payments');

  const total   = donations.reduce((s,d)=>s+parseFloat(d.Amount||0),0);
  const avg     = donations.length ? total/donations.length : 0;
  const maxD    = donations.length ? Math.max(...donations.map(d=>parseFloat(d.Amount||0))) : 0;
  const minD    = donations.length ? Math.min(...donations.map(d=>parseFloat(d.Amount||0))) : 0;
  const above3k = donations.filter(d=>parseFloat(d.Amount)>3000).length;

  const sg = document.getElementById('statsGrid');
  sg.innerHTML = [
    {icon:'👤', label:'Total Donors',     value:donors.length,          sub:'Registered donors'},
    {icon:'💰', label:'Total Donations',  value:donations.length,       sub:'Donation records'},
    {icon:'💵', label:'Amount Raised',    value:'PKR '+total.toLocaleString(), sub:'Total collected'},
    {icon:'📊', label:'Avg Donation',     value:'PKR '+avg.toFixed(0),  sub:'Per donation'},
    {icon:'🔝', label:'Highest Donation', value:'PKR '+maxD.toLocaleString(), sub:'Single max'},
    {icon:'🔻', label:'Lowest Donation',  value:'PKR '+minD.toLocaleString(), sub:'Single min'},
    {icon:'📣', label:'Campaigns',        value:campaigns.length,       sub:'Active campaigns'},
    {icon:'💎', label:'High Donations',   value:above3k,               sub:'Above PKR 3,000'},
  ].map(s=>`
    <div class="stat-card">
      <div class="stat-icon">${s.icon}</div>
      <div class="stat-label">${s.label}</div>
      <div class="stat-value">${s.value}</div>
      <div class="stat-sub">${s.sub}</div>
    </div>`).join('');

  // Recent donations table
  const rd = document.getElementById('recentDonations');
  const recent = [...donations].sort((a,b)=>new Date(b.Date)-new Date(a.Date)).slice(0,5);
  rd.innerHTML = `<thead><tr><th>Donor</th><th>Campaign</th><th>Amount</th></tr></thead><tbody>`+
    recent.map(d=>`<tr>
      <td>${getDonorName(d.Donor_Id)}</td>
      <td>${getCampaignTitle(d.Campaign_Id)}</td>
      <td style="color:#a78bfa;font-weight:700">PKR ${parseFloat(d.Amount).toLocaleString()}</td>
    </tr>`).join('')+'</tbody>';

  // Active campaigns
  const ac = document.getElementById('activeCampaigns');
  ac.innerHTML = campaigns.slice(0,4).map(c=>{
    const pct = Math.min(100, (parseFloat(c.collected_amount)/70000*100)).toFixed(0);
    return `<div style="margin-bottom:14px">
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px">
        <span style="color:#cbd5e1">${c.Title}</span>
        <span style="color:#a78bfa;font-weight:700">PKR ${parseFloat(c.collected_amount).toLocaleString()}</span>
      </div>
      <div class="progress-bar-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
      <div style="font-size:11px;color:#64748b">${pct}% of target</div>
    </div>`;
  }).join('');

  renderDashboardCharts(donations, campaigns, payments);
}

function renderDashboardCharts(donations, campaigns, payments) {
  // Destroy old charts
  ['chartCampaign','chartPayment','chartDonors'].forEach(id => {
    if (charts[id]) { charts[id].destroy(); delete charts[id]; }
  });

  const purple = 'rgba(139,92,246,0.8)';
  const cyan   = 'rgba(6,182,212,0.8)';
  const green  = 'rgba(16,185,129,0.8)';
  const amber  = 'rgba(245,158,11,0.8)';

  // Campaign donations
  const campTotals = {};
  donations.forEach(d => {
    campTotals[d.Campaign_Id] = (campTotals[d.Campaign_Id]||0) + parseFloat(d.Amount||0);
  });
  const campLabels = Object.keys(campTotals).map(id => getCampaignTitle(parseInt(id)));
  const campVals   = Object.values(campTotals);
  charts['chartCampaign'] = new Chart(document.getElementById('chartCampaign'), {
    type:'bar',
    data:{ labels:campLabels, datasets:[{label:'Total (PKR)', data:campVals, backgroundColor:purple, borderRadius:6}] },
    options:{ plugins:{legend:{display:false}}, scales:{x:{ticks:{color:'#64748b'}},y:{ticks:{color:'#64748b'}}}, responsive:true }
  });

  // Payment types
  const payTypes = {};
  payments.forEach(p => payTypes[p.Type] = (payTypes[p.Type]||0)+1);
  charts['chartPayment'] = new Chart(document.getElementById('chartPayment'), {
    type:'doughnut',
    data:{ labels:Object.keys(payTypes), datasets:[{data:Object.values(payTypes), backgroundColor:[purple,cyan,green,amber,'#f472b6']}] },
    options:{ plugins:{legend:{labels:{color:'#94a3b8'}}}, responsive:true }
  });

  // Top donors
  const donorTotals = {};
  donations.forEach(d => {
    const name = getDonorName(d.Donor_Id);
    donorTotals[name] = (donorTotals[name]||0) + parseFloat(d.Amount||0);
  });
  const sorted = Object.entries(donorTotals).sort((a,b)=>b[1]-a[1]);
  charts['chartDonors'] = new Chart(document.getElementById('chartDonors'), {
    type:'bar',
    data:{ labels:sorted.map(x=>x[0]), datasets:[{label:'Total (PKR)', data:sorted.map(x=>x[1]), backgroundColor:cyan, borderRadius:6}] },
    options:{ plugins:{legend:{display:false}}, scales:{x:{ticks:{color:'#64748b'}},y:{ticks:{color:'#64748b'}}}, responsive:true, indexAxis:'y' }
  });
}

// ========== DONORS ==========
function renderDonors() {
  const q  = (document.getElementById('searchDonors')||{}).value?.toLowerCase()||'';
  const s  = (document.getElementById('sortDonors')||{}).value||'asc';
  let data = getTable('donors').filter(d => d.Name?.toLowerCase().includes(q)||d.Email?.toLowerCase().includes(q)||d.Address?.toLowerCase().includes(q));
  data.sort((a,b) => s==='asc' ? a.Name.localeCompare(b.Name) : b.Name.localeCompare(a.Name));
  document.getElementById('donorBody').innerHTML = data.map(d=>`<tr>
    <td>${d.Donor_Id}</td><td>${d.Name}</td><td>${d.Email}</td><td>${d.Phone_no}</td><td>${d.Address}</td>
    <td><div class="action-btns">
      <button class="btn btn-edit" onclick="openEditDonor(${d.Donor_Id})">✏️ Edit</button>
      <button class="btn btn-del"  onclick="openDeleteRow('donors','Donor_Id',${d.Donor_Id})">🗑️</button>
    </div></td>
  </tr>`).join('') || '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">👤</div><p>No donors found</p></div></td></tr>';
}
function donorForm(d={}) {
  return `<form id="modalForm"><div class="field"><label>Donor ID</label><input name="Donor_Id" type="number" value="${d.Donor_Id||nextId('donors','Donor_Id')}" ${d.Donor_Id?'readonly':''}></div>
  <div class="field"><label>Name</label><input name="Name" value="${d.Name||''}"></div>
  <div class="field"><label>Email</label><input name="Email" type="email" value="${d.Email||''}"></div>
  <div class="field"><label>Phone</label><input name="Phone_no" value="${d.Phone_no||''}"></div>
  <div class="field"><label>Address</label><input name="Address" value="${d.Address||''}"></div></form>`;
}
function openAddDonor()        { openModal('Add Donor', donorForm(), 'add', 'donors'); }
function openEditDonor(id)     { const d=getTable('donors').find(r=>r.Donor_Id===id); openModal('Edit Donor', donorForm(d), 'edit', 'donors', {col:'Donor_Id',val:id}); }

// ========== ORGANIZATIONS ==========
function renderOrganizations() {
  const q  = (document.getElementById('searchOrg')||{}).value?.toLowerCase()||'';
  let data = getTable('organizations').filter(d => d.Name?.toLowerCase().includes(q)||d.Email?.toLowerCase().includes(q)||d.Registration_no?.toLowerCase().includes(q));
  document.getElementById('orgBody').innerHTML = data.map(d=>`<tr>
    <td>${d.Organ_Id}</td><td>${d.Name}</td><td>${d.Email}</td><td>${d.Registration_no}</td>
    <td><div class="action-btns">
      <button class="btn btn-edit" onclick="openEditOrg(${d.Organ_Id})">✏️ Edit</button>
      <button class="btn btn-del"  onclick="openDeleteRow('organizations','Organ_Id',${d.Organ_Id})">🗑️</button>
    </div></td>
  </tr>`).join('') || '<tr><td colspan="5"><div class="empty-state"><p>No organizations found</p></div></td></tr>';
}
function orgForm(d={}) {
  return `<form id="modalForm"><div class="field"><label>Org ID</label><input name="Organ_Id" type="number" value="${d.Organ_Id||nextId('organizations','Organ_Id')}" ${d.Organ_Id?'readonly':''}></div>
  <div class="field"><label>Name</label><input name="Name" value="${d.Name||''}"></div>
  <div class="field"><label>Email</label><input name="Email" type="email" value="${d.Email||''}"></div>
  <div class="field"><label>Registration No</label><input name="Registration_no" value="${d.Registration_no||''}"></div></form>`;
}
function openAddOrg()        { openModal('Add Organization', orgForm(), 'add', 'organizations'); }
function openEditOrg(id)     { const d=getTable('organizations').find(r=>r.Organ_Id===id); openModal('Edit Organization', orgForm(d), 'edit', 'organizations', {col:'Organ_Id',val:id}); }

// ========== CAMPAIGNS ==========
function renderCampaigns() {
  const q    = (document.getElementById('searchCampaign')||{}).value?.toLowerCase()||'';
  const orgs = getTable('organizations');
  let data   = getTable('campaigns').filter(d => d.Title?.toLowerCase().includes(q)||getOrgName(d.Organ_Id).toLowerCase().includes(q));

  // Cards
  document.getElementById('campaignCards').innerHTML = data.map(c => {
    const org = orgs.find(o=>o.Organ_Id===c.Organ_Id)||{};
    const pct = Math.min(100,(parseFloat(c.collected_amount)/70000*100)).toFixed(0);
    return `<div class="camp-card">
      <div class="camp-card-title">${c.Title}</div>
      <div class="camp-card-org">🏢 ${org.Name||'N/A'}</div>
      <div class="camp-card-amount">PKR ${parseFloat(c.collected_amount).toLocaleString()}</div>
      <div class="progress-bar-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
      <div class="camp-dates">📅 ${c.start_date} → ${c.end_date}</div>
    </div>`;
  }).join('');

  // Table
  document.getElementById('campaignBody').innerHTML = data.map(c => {
    const pct = Math.min(100,(parseFloat(c.collected_amount)/70000*100)).toFixed(0);
    return `<tr>
      <td>${c.Campaign_Id}</td><td style="font-weight:600;color:#f1f5f9">${c.Title}</td>
      <td>${getOrgName(c.Organ_Id)}</td>
      <td style="color:#a78bfa;font-weight:700">PKR ${parseFloat(c.collected_amount).toLocaleString()}</td>
      <td>${c.start_date}</td><td>${c.end_date}</td>
      <td><div class="progress-bar-wrap" style="min-width:80px"><div class="progress-bar" style="width:${pct}%"></div></div><small style="color:#64748b">${pct}%</small></td>
      <td><div class="action-btns">
        <button class="btn btn-edit" onclick="openEditCampaign(${c.Campaign_Id})">✏️</button>
        <button class="btn btn-del"  onclick="openDeleteRow('campaigns','Campaign_Id',${c.Campaign_Id})">🗑️</button>
      </div></td>
    </tr>`;
  }).join('');
}
function campaignForm(d={}) {
  const opts = getTable('organizations').map(o=>`<option value="${o.Organ_Id}" ${d.Organ_Id===o.Organ_Id?'selected':''}>${o.Name}</option>`).join('');
  return `<form id="modalForm">
  <div class="field"><label>Campaign ID</label><input name="Campaign_Id" type="number" value="${d.Campaign_Id||nextId('campaigns','Campaign_Id')}" ${d.Campaign_Id?'readonly':''}></div>
  <div class="field"><label>Organization</label><select name="Organ_Id">${opts}</select></div>
  <div class="field"><label>Title</label><input name="Title" value="${d.Title||''}"></div>
  <div class="field"><label>Collected Amount</label><input name="collected_amount" type="number" value="${d.collected_amount||0}"></div>
  <div class="field"><label>Start Date</label><input name="start_date" type="date" value="${d.start_date||''}"></div>
  <div class="field"><label>End Date</label><input name="end_date" type="date" value="${d.end_date||''}"></div></form>`;
}
function openAddCampaign()     { openModal('Add Campaign', campaignForm(), 'add', 'campaigns'); }
function openEditCampaign(id)  { const d=getTable('campaigns').find(r=>r.Campaign_Id===id); openModal('Edit Campaign', campaignForm(d), 'edit', 'campaigns', {col:'Campaign_Id',val:id}); }

// ========== DONATIONS ==========
function renderDonations() {
  const q = (document.getElementById('searchDonation')||{}).value?.toLowerCase()||'';
  const s = (document.getElementById('sortDonation')||{}).value||'desc';
  let data = getTable('donations').filter(d =>
    getDonorName(d.Donor_Id).toLowerCase().includes(q) ||
    getCampaignTitle(d.Campaign_Id).toLowerCase().includes(q)
  );
  data.sort((a,b) => s==='desc' ? parseFloat(b.Amount)-parseFloat(a.Amount) : parseFloat(a.Amount)-parseFloat(b.Amount));
  document.getElementById('donationBody').innerHTML = data.map(d=>`<tr>
    <td>${d.Donation_Id}</td>
    <td>${getDonorName(d.Donor_Id)}</td>
    <td>${getCampaignTitle(d.Campaign_Id)}</td>
    <td style="color:#a78bfa;font-weight:700">PKR ${parseFloat(d.Amount).toLocaleString()}</td>
    <td>${d.Date}</td><td>${d.Payment_date}</td>
    <td><div class="action-btns">
      <button class="btn btn-edit" onclick="openEditDonation(${d.Donation_Id})">✏️</button>
      <button class="btn btn-del"  onclick="openDeleteRow('donations','Donation_Id',${d.Donation_Id})">🗑️</button>
    </div></td>
  </tr>`).join('');
}
function donationForm(d={}) {
  const dOpts = getTable('donors').map(o=>`<option value="${o.Donor_Id}" ${d.Donor_Id===o.Donor_Id?'selected':''}>${o.Name}</option>`).join('');
  const cOpts = getTable('campaigns').map(o=>`<option value="${o.Campaign_Id}" ${d.Campaign_Id===o.Campaign_Id?'selected':''}>${o.Title}</option>`).join('');
  return `<form id="modalForm">
  <div class="field"><label>Donation ID</label><input name="Donation_Id" type="number" value="${d.Donation_Id||nextId('donations','Donation_Id')}" ${d.Donation_Id?'readonly':''}></div>
  <div class="field"><label>Donor</label><select name="Donor_Id">${dOpts}</select></div>
  <div class="field"><label>Campaign</label><select name="Campaign_Id">${cOpts}</select></div>
  <div class="field"><label>Amount (PKR)</label><input name="Amount" type="number" value="${d.Amount||''}"></div>
  <div class="field"><label>Date</label><input name="Date" type="date" value="${d.Date||''}"></div>
  <div class="field"><label>Payment Date</label><input name="Payment_date" type="date" value="${d.Payment_date||''}"></div></form>`;
}
function openAddDonation()     { openModal('Add Donation', donationForm(), 'add', 'donations'); }
function openEditDonation(id)  { const d=getTable('donations').find(r=>r.Donation_Id===id); openModal('Edit Donation', donationForm(d), 'edit', 'donations', {col:'Donation_Id',val:id}); }

// Generic delete opener
function openDeleteRow(table, pkCol, pkVal) {
  openModal('Confirm Delete',`<p style="color:#f87171;font-size:15px">⚠️ Are you sure you want to delete this record? This action cannot be undone.</p>`,'delete', table, {col:pkCol, val:pkVal});
}



// ========== PAYMENTS ==========
function renderPayments() {
  const q = (document.getElementById('searchPayment')||{}).value?.toLowerCase()||'';
  let data = getTable('payments').filter(d => d.Type?.toLowerCase().includes(q)||d.Status?.toLowerCase().includes(q));
  document.getElementById('paymentBody').innerHTML = data.map(d=>`<tr>
    <td>${d.Pay_Id}</td><td>${d.Type}</td>
    <td><span class="badge ${d.Status==='Completed'?'badge-success':'badge-pending'}">${d.Status}</span></td>
    <td>${d.Time}</td>
    <td><div class="action-btns">
      <button class="btn btn-edit" onclick="openEditPayment(${d.Pay_Id})">Edit</button>
      <button class="btn btn-del"  onclick="openDeleteRow('payments','Pay_Id',${d.Pay_Id})">Del</button>
    </div></td>
  </tr>`).join('');
}
function paymentForm(d={}) {
  return `<form id="modalForm">
  <div class="field"><label>Pay ID</label><input name="Pay_Id" type="number" value="${d.Pay_Id||nextId('payments','Pay_Id')}" ${d.Pay_Id?'readonly':''}></div>
  <div class="field"><label>Type</label><select name="Type">
    <option ${d.Type==='Card'?'selected':''}>Card</option>
    <option ${d.Type==='Cash'?'selected':''}>Cash</option>
    <option ${d.Type==='Online'?'selected':''}>Online</option>
    <option ${d.Type==='Bank'?'selected':''}>Bank</option>
  </select></div>
  <div class="field"><label>Status</label><select name="Status">
    <option ${d.Status==='Completed'?'selected':''}>Completed</option>
    <option ${d.Status==='Pending'?'selected':''}>Pending</option>
    <option ${d.Status==='Failed'?'selected':''}>Failed</option>
  </select></div>
  <div class="field"><label>Time</label><input name="Time" type="time" value="${(d.Time||'').substring(0,5)}"></div></form>`;
}
function openAddPayment()     { openModal('Add Payment', paymentForm(), 'add', 'payments'); }
function openEditPayment(id)  { const d=getTable('payments').find(r=>r.Pay_Id===id); openModal('Edit Payment', paymentForm(d), 'edit', 'payments', {col:'Pay_Id',val:id}); }

// ========== TRANSACTIONS ==========
function renderTransactions() {
  const q = (document.getElementById('searchTrans')||{}).value?.toLowerCase()||'';
  let data = getTable('transactions').filter(d => String(d.Trans_Id).includes(q)||d.Status?.toLowerCase().includes(q));
  document.getElementById('transactionBody').innerHTML = data.map(d=>`<tr>
    <td>${d.Trans_Id}</td><td>${d.Donation_Id}</td><td>${d.Pay_Id}</td>
    <td><span class="badge ${d.Status==='Success'?'badge-success':d.Status==='Pending'?'badge-pending':'badge-failed'}">${d.Status}</span></td>
    <td style="color:#64748b;font-size:12px">${d.Timestamp||''}</td>
    <td><div class="action-btns">
      <button class="btn btn-edit" onclick="openEditTransaction(${d.Trans_Id})">Edit</button>
      <button class="btn btn-del"  onclick="openDeleteRow('transactions','Trans_Id',${d.Trans_Id})">Del</button>
    </div></td>
  </tr>`).join('');
}
function transactionForm(d={}) {
  const dOpts = getTable('donations').map(o=>`<option value="${o.Donation_Id}" ${d.Donation_Id===o.Donation_Id?'selected':''}>#${o.Donation_Id} - ${getDonorName(o.Donor_Id)}</option>`).join('');
  const pOpts = getTable('payments').map(o=>`<option value="${o.Pay_Id}" ${d.Pay_Id===o.Pay_Id?'selected':''}>#${o.Pay_Id} - ${o.Type}</option>`).join('');
  return `<form id="modalForm">
  <div class="field"><label>Trans ID</label><input name="Trans_Id" type="number" value="${d.Trans_Id||nextId('transactions','Trans_Id')}" ${d.Trans_Id?'readonly':''}></div>
  <div class="field"><label>Donation</label><select name="Donation_Id">${dOpts}</select></div>
  <div class="field"><label>Payment</label><select name="Pay_Id">${pOpts}</select></div>
  <div class="field"><label>Status</label><select name="Status">
    <option ${d.Status==='Success'?'selected':''}>Success</option>
    <option ${d.Status==='Pending'?'selected':''}>Pending</option>
    <option ${d.Status==='Failed'?'selected':''}>Failed</option>
  </select></div>
  <div class="field"><label>Timestamp</label><input name="Timestamp" type="datetime-local" value="${(d.Timestamp||'').substring(0,16)}"></div></form>`;
}
function openAddTransaction()     { openModal('Add Transaction', transactionForm(), 'add', 'transactions'); }
function openEditTransaction(id)  { const d=getTable('transactions').find(r=>r.Trans_Id===id); openModal('Edit Transaction', transactionForm(d), 'edit', 'transactions', {col:'Trans_Id',val:id}); }

// ========== FEEDBACK ==========
function renderFeedback() {
  const q = (document.getElementById('searchFeedback')||{}).value?.toLowerCase()||'';
  let data = getTable('feedback').filter(d => getDonorName(d.Donor_Id).toLowerCase().includes(q)||d.Messages?.toLowerCase().includes(q));
  document.getElementById('feedbackGrid').innerHTML = data.map(d=>`
    <div class="feedback-card">
      <div class="feedback-card-donor">&#128100; ${getDonorName(d.Donor_Id)}</div>
      <div style="font-size:11px;color:#64748b;margin:2px 0">${getCampaignTitle(d.Campaign_Id)}</div>
      <div class="feedback-card-msg">"${d.Messages}"</div>
      <div class="stars">${stars(d.Rating)}</div>
    </div>`).join('');
  document.getElementById('feedbackBody').innerHTML = data.map(d=>`<tr>
    <td>${d.Feedback_Id}</td>
    <td>${getDonorName(d.Donor_Id)}</td>
    <td>${getCampaignTitle(d.Campaign_Id)}</td>
    <td style="font-style:italic;color:#94a3b8">${d.Messages}</td>
    <td style="color:#fbbf24">${stars(d.Rating)} (${d.Rating})</td>
    <td><div class="action-btns">
      <button class="btn btn-edit" onclick="openEditFeedback(${d.Feedback_Id})">Edit</button>
      <button class="btn btn-del"  onclick="openDeleteRow('feedback','Feedback_Id',${d.Feedback_Id})">Del</button>
    </div></td>
  </tr>`).join('');
}
function feedbackForm(d={}) {
  const dOpts = getTable('donors').map(o=>`<option value="${o.Donor_Id}" ${d.Donor_Id===o.Donor_Id?'selected':''}>${o.Name}</option>`).join('');
  const cOpts = getTable('campaigns').map(o=>`<option value="${o.Campaign_Id}" ${d.Campaign_Id===o.Campaign_Id?'selected':''}>${o.Title}</option>`).join('');
  return `<form id="modalForm">
  <div class="field"><label>Feedback ID</label><input name="Feedback_Id" type="number" value="${d.Feedback_Id||nextId('feedback','Feedback_Id')}" ${d.Feedback_Id?'readonly':''}></div>
  <div class="field"><label>Donor</label><select name="Donor_Id">${dOpts}</select></div>
  <div class="field"><label>Campaign</label><select name="Campaign_Id">${cOpts}</select></div>
  <div class="field"><label>Message</label><textarea name="Messages">${d.Messages||''}</textarea></div>
  <div class="field"><label>Rating (1-5)</label><input name="Rating" type="number" min="1" max="5" value="${d.Rating||5}"></div></form>`;
}
function openAddFeedback()     { openModal('Add Feedback', feedbackForm(), 'add', 'feedback'); }
function openEditFeedback(id)  { const d=getTable('feedback').find(r=>r.Feedback_Id===id); openModal('Edit Feedback', feedbackForm(d), 'edit', 'feedback', {col:'Feedback_Id',val:id}); }

// ========== NOTIFICATIONS ==========
function renderNotifications() {
  const q = (document.getElementById('searchNotif')||{}).value?.toLowerCase()||'';
  let data = getTable('notifications').filter(d => d.Message?.toLowerCase().includes(q)||getDonorName(d.Donor_Id).toLowerCase().includes(q));
  document.getElementById('notifList').innerHTML = data.map(d=>`
    <div class="notif-item">
      <div class="notif-icon" style="font-size:20px;color:#a78bfa">&#128276;</div>
      <div>
        <div class="notif-msg">${d.Message}</div>
        <div class="notif-meta">Donor: ${getDonorName(d.Donor_Id)} &nbsp;|&nbsp; Date: ${d.Date} ${d.Time}</div>
      </div>
      <div class="notif-actions">
        <button class="btn btn-edit" onclick="openEditNotification(${d.Not_Id})">Edit</button>
        <button class="btn btn-del"  onclick="openDeleteRow('notifications','Not_Id',${d.Not_Id})">Del</button>
      </div>
    </div>`).join('') || '<div class="empty-state"><div class="empty-icon">&#128276;</div><p>No notifications</p></div>';
}
function notificationForm(d={}) {
  const dOpts = getTable('donors').map(o=>`<option value="${o.Donor_Id}" ${d.Donor_Id===o.Donor_Id?'selected':''}>${o.Name}</option>`).join('');
  return `<form id="modalForm">
  <div class="field"><label>Notif ID</label><input name="Not_Id" type="number" value="${d.Not_Id||nextId('notifications','Not_Id')}" ${d.Not_Id?'readonly':''}></div>
  <div class="field"><label>Donor</label><select name="Donor_Id">${dOpts}</select></div>
  <div class="field"><label>Message</label><textarea name="Message">${d.Message||''}</textarea></div>
  <div class="field"><label>Date</label><input name="Date" type="date" value="${d.Date||''}"></div>
  <div class="field"><label>Time</label><input name="Time" type="time" value="${(d.Time||'').substring(0,5)}"></div></form>`;
}
function openAddNotification()    { openModal('Add Notification', notificationForm(), 'add', 'notifications'); }
function openEditNotification(id) { const d=getTable('notifications').find(r=>r.Not_Id===id); openModal('Edit Notification', notificationForm(d), 'edit', 'notifications', {col:'Not_Id',val:id}); }

// ========== BENEFICIARIES ==========
function renderBeneficiaries() {
  const q = (document.getElementById('searchBenef')||{}).value?.toLowerCase()||'';
  let data = getTable('beneficiaries').filter(d => d.Name?.toLowerCase().includes(q)||d.Need_description?.toLowerCase().includes(q));
  document.getElementById('benefBody').innerHTML = data.map(d=>`<tr>
    <td>${d.Benef_Id}</td>
    <td>${getCampaignTitle(d.Campaign_Id)}</td>
    <td style="font-weight:600;color:#f1f5f9">${d.Name}</td>
    <td style="color:#94a3b8;font-style:italic">${d.Need_description}</td>
    <td><div class="action-btns">
      <button class="btn btn-edit" onclick="openEditBeneficiary(${d.Benef_Id})">Edit</button>
      <button class="btn btn-del"  onclick="openDeleteRow('beneficiaries','Benef_Id',${d.Benef_Id})">Del</button>
    </div></td>
  </tr>`).join('');
}
function beneficiaryForm(d={}) {
  const cOpts = getTable('campaigns').map(o=>`<option value="${o.Campaign_Id}" ${d.Campaign_Id===o.Campaign_Id?'selected':''}>${o.Title}</option>`).join('');
  return `<form id="modalForm">
  <div class="field"><label>Benef ID</label><input name="Benef_Id" type="number" value="${d.Benef_Id||nextId('beneficiaries','Benef_Id')}" ${d.Benef_Id?'readonly':''}></div>
  <div class="field"><label>Campaign</label><select name="Campaign_Id">${cOpts}</select></div>
  <div class="field"><label>Name</label><input name="Name" value="${d.Name||''}"></div>
  <div class="field"><label>Need Description</label><textarea name="Need_description">${d.Need_description||''}</textarea></div></form>`;
}
function openAddBeneficiary()    { openModal('Add Beneficiary', beneficiaryForm(), 'add', 'beneficiaries'); }
function openEditBeneficiary(id) { const d=getTable('beneficiaries').find(r=>r.Benef_Id===id); openModal('Edit Beneficiary', beneficiaryForm(d), 'edit', 'beneficiaries', {col:'Benef_Id',val:id}); }

// ========== REPORTS ==========
function renderReports() {
  const q = (document.getElementById('searchReport')||{}).value?.toLowerCase()||'';
  let data = getTable('reports').filter(d => getCampaignTitle(d.Campaign_Id).toLowerCase().includes(q));
  document.getElementById('reportBody').innerHTML = data.map(d=>{
    const bal = parseFloat(d.Total_amount) - parseFloat(d.Expenses);
    return `<tr>
      <td>${d.Report_Id}</td>
      <td>${getCampaignTitle(d.Campaign_Id)}</td>
      <td style="color:#34d399;font-weight:700">PKR ${parseFloat(d.Total_amount).toLocaleString()}</td>
      <td style="color:#f87171;font-weight:700">PKR ${parseFloat(d.Expenses).toLocaleString()}</td>
      <td style="color:#a78bfa;font-weight:700">PKR ${bal.toLocaleString()}</td>
      <td><div class="action-btns">
        <button class="btn btn-edit" onclick="openEditReport(${d.Report_Id})">Edit</button>
        <button class="btn btn-del"  onclick="openDeleteRow('reports','Report_Id',${d.Report_Id})">Del</button>
      </div></td>
    </tr>`;
  }).join('');
  renderReportChart(data);
}
function renderReportChart(data) {
  if (charts['chartReport']) { charts['chartReport'].destroy(); delete charts['chartReport']; }
  const labels = data.map(d => getCampaignTitle(d.Campaign_Id));
  charts['chartReport'] = new Chart(document.getElementById('chartReport'), {
    type:'bar',
    data:{ labels, datasets:[
      {label:'Total Amount', data:data.map(d=>d.Total_amount), backgroundColor:'rgba(52,211,153,0.7)', borderRadius:6},
      {label:'Expenses',     data:data.map(d=>d.Expenses),     backgroundColor:'rgba(248,113,113,0.7)', borderRadius:6}
    ]},
    options:{ plugins:{legend:{labels:{color:'#94a3b8'}}}, scales:{x:{ticks:{color:'#64748b'}},y:{ticks:{color:'#64748b'}}}, responsive:true }
  });
}
function reportForm(d={}) {
  const cOpts = getTable('campaigns').map(o=>`<option value="${o.Campaign_Id}" ${d.Campaign_Id===o.Campaign_Id?'selected':''}>${o.Title}</option>`).join('');
  return `<form id="modalForm">
  <div class="field"><label>Report ID</label><input name="Report_Id" type="number" value="${d.Report_Id||nextId('reports','Report_Id')}" ${d.Report_Id?'readonly':''}></div>
  <div class="field"><label>Campaign</label><select name="Campaign_Id">${cOpts}</select></div>
  <div class="field"><label>Total Amount</label><input name="Total_amount" type="number" value="${d.Total_amount||0}"></div>
  <div class="field"><label>Expenses</label><input name="Expenses" type="number" value="${d.Expenses||0}"></div></form>`;
}
function openAddReport()    { openModal('Add Report', reportForm(), 'add', 'reports'); }
function openEditReport(id) { const d=getTable('reports').find(r=>r.Report_Id===id); openModal('Edit Report', reportForm(d), 'edit', 'reports', {col:'Report_Id',val:id}); }

// ========== CAMPAIGN UPDATES ==========
function renderCampaignUpdates() {
  const q = (document.getElementById('searchUpdate')||{}).value?.toLowerCase()||'';
  let data = getTable('campaign_updates').filter(d => d.Update_text?.toLowerCase().includes(q)||getCampaignTitle(d.Campaign_Id).toLowerCase().includes(q));
  data.sort((a,b) => new Date(b.Update_date)-new Date(a.Update_date));
  document.getElementById('updatesList').innerHTML = data.map(d=>`
    <div class="update-item">
      <div>
        <div class="update-camp">Campaign: ${getCampaignTitle(d.Campaign_Id)}</div>
        <div class="update-text">${d.Update_text}</div>
      </div>
      <div style="margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;gap:8px">
        <div class="update-date">Date: ${d.Update_date}</div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-edit" onclick="openEditUpdate(${d.Update_Id})">Edit</button>
          <button class="btn btn-del"  onclick="openDeleteRow('campaign_updates','Update_Id',${d.Update_Id})">Del</button>
        </div>
      </div>
    </div>`).join('') || '<div class="empty-state"><div class="empty-icon">&#128221;</div><p>No updates found</p></div>';
}
function updateForm(d={}) {
  const cOpts = getTable('campaigns').map(o=>`<option value="${o.Campaign_Id}" ${d.Campaign_Id===o.Campaign_Id?'selected':''}>${o.Title}</option>`).join('');
  return `<form id="modalForm">
  <div class="field"><label>Update ID</label><input name="Update_Id" type="number" value="${d.Update_Id||nextId('campaign_updates','Update_Id')}" ${d.Update_Id?'readonly':''}></div>
  <div class="field"><label>Campaign</label><select name="Campaign_Id">${cOpts}</select></div>
  <div class="field"><label>Update Text</label><textarea name="Update_text">${d.Update_text||''}</textarea></div>
  <div class="field"><label>Date</label><input name="Update_date" type="date" value="${d.Update_date||''}"></div></form>`;
}
function openAddUpdate()    { openModal('Add Update', updateForm(), 'add', 'campaign_updates'); }
function openEditUpdate(id) { const d=getTable('campaign_updates').find(r=>r.Update_Id===id); openModal('Edit Update', updateForm(d), 'edit', 'campaign_updates', {col:'Update_Id',val:id}); }

// ========== ADMINS ==========
function renderAdmins() {
  const q = (document.getElementById('searchAdmin')||{}).value?.toLowerCase()||'';
  let data = getTable('admins').filter(d => d.Name?.toLowerCase().includes(q)||d.Email?.toLowerCase().includes(q));
  document.getElementById('adminBody').innerHTML = data.map(d=>`<tr>
    <td>${d.Admin_Id}</td>
    <td style="font-weight:600;color:#f1f5f9">${d.Name}</td>
    <td>${d.Email}</td><td>${d.Phone_no}</td>
    <td><div class="action-btns">
      <button class="btn btn-edit" onclick="openEditAdmin(${d.Admin_Id})">Edit</button>
      <button class="btn btn-del"  onclick="openDeleteRow('admins','Admin_Id',${d.Admin_Id})">Del</button>
    </div></td>
  </tr>`).join('');
}
function adminForm(d={}) {
  return `<form id="modalForm">
  <div class="field"><label>Admin ID</label><input name="Admin_Id" type="number" value="${d.Admin_Id||nextId('admins','Admin_Id')}" ${d.Admin_Id?'readonly':''}></div>
  <div class="field"><label>Name</label><input name="Name" value="${d.Name||''}"></div>
  <div class="field"><label>Email</label><input name="Email" type="email" value="${d.Email||''}"></div>
  <div class="field"><label>Phone</label><input name="Phone_no" value="${d.Phone_no||''}"></div></form>`;
}
function openAddAdmin()    { openModal('Add Admin', adminForm(), 'add', 'admins'); }
function openEditAdmin(id) { const d=getTable('admins').find(r=>r.Admin_Id===id); openModal('Edit Admin', adminForm(d), 'edit', 'admins', {col:'Admin_Id',val:id}); }

// ========== ANALYTICS ==========
// ========== ANALYTICS & SQL FEATURES ==========
let currentJoinType = 'inner';

function renderAnalytics() {
  renderJoins();
  populateProcSelects();
  updateFunctions();
  renderAggregates();
  renderGroupBy();
}

function switchAnalyticsTab(tab, btn) {
  document.querySelectorAll('.atab').forEach(b => b.classList.remove('active'));
  ['analyticsView1', 'analyticsProcedures', 'analyticsFunctions', 'analyticsAgg', 'analyticsGrpby'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  });
  const map = { view1: 'analyticsView1', procedures: 'analyticsProcedures', functions: 'analyticsFunctions', agg: 'analyticsAgg', grpby: 'analyticsGrpby' };
  const target = document.getElementById(map[tab]);
  if (target) target.classList.add('active');
  btn.classList.add('active');
}

function setJoinType(type, btn) {
  currentJoinType = type;
  document.querySelectorAll('.join-controls .btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderJoins();
}

function renderJoins() {
  const donors = getTable('donors');
  const donations = getTable('donations');
  const campaigns = getTable('campaigns');
  let html = '';
  const header = document.getElementById('joinHeader');

  if (currentJoinType === 'inner') {
    header.innerHTML = '<th>Donor Name</th><th>Campaign Title</th><th>Amount</th>';
    html = donations.map(dn => `<tr>
      <td>${getDonorName(dn.Donor_Id)}</td>
      <td>${getCampaignTitle(dn.Campaign_Id)}</td>
      <td style="color:#a78bfa;font-weight:700">PKR ${parseFloat(dn.Amount).toLocaleString()}</td>
    </tr>`).join('');
  } else if (currentJoinType === 'left') {
    header.innerHTML = '<th>Donor Name (ALL)</th><th>Amount (IF ANY)</th>';
    html = donors.map(d => {
      const dn = donations.find(x => x.Donor_Id === d.Donor_Id);
      return `<tr>
        <td>${d.Name}</td>
        <td style="color:${dn?'#a78bfa':'#64748b'}">${dn ? 'PKR ' + parseFloat(dn.Amount).toLocaleString() : 'NULL'}</td>
      </tr>`;
    }).join('');
  } else if (currentJoinType === 'right') {
    header.innerHTML = '<th>Donation ID</th><th>Donor Name (IF EXISTS)</th><th>Amount</th>';
    html = donations.map(dn => {
      const d = donors.find(x => x.Donor_Id === dn.Donor_Id);
      return `<tr>
        <td>${dn.Donation_Id}</td>
        <td>${d ? d.Name : 'NULL'}</td>
        <td style="color:#a78bfa;font-weight:700">PKR ${parseFloat(dn.Amount).toLocaleString()}</td>
      </tr>`;
    }).join('');
  } else if (currentJoinType === 'full') {
    header.innerHTML = '<th>Entity</th><th>Info</th><th>Value</th>';
    // Simplified full join representation
    const donorsStr = donors.map(d => `<tr><td>Donor</td><td>${d.Name}</td><td>ID: ${d.Donor_Id}</td></tr>`).join('');
    const donatStr = donations.map(dn => `<tr><td>Donation</td><td>#${dn.Donation_Id}</td><td>PKR ${dn.Amount}</td></tr>`).join('');
    html = donorsStr + donatStr;
  }
  document.getElementById('view1Body').innerHTML = html;
}

function populateProcSelects() {
  const dOpts = getTable('donors').map(d => `<option value="${d.Donor_Id}">${d.Name}</option>`).join('');
  const cOpts = getTable('campaigns').map(c => `<option value="${c.Campaign_Id}">${c.Title}</option>`).join('');
  
  const p1 = document.getElementById('procDonorId');
  const p2 = document.getElementById('procCampaignId');
  const f1 = document.getElementById('funcDonorId1');
  const f2 = document.getElementById('funcDonorId2');
  const f3 = document.getElementById('funcCampaignId');

  if(p1) p1.innerHTML = dOpts;
  if(p2) p2.innerHTML = cOpts;
  if(f1) { f1.innerHTML = dOpts; f1.onchange = updateFunctions; }
  if(f2) { f2.innerHTML = dOpts; f2.onchange = updateFunctions; }
  if(f3) { f3.innerHTML = cOpts; f3.onchange = updateFunctions; }
}

function execGetDonationsByDonor() {
  const id = parseInt(document.getElementById('procDonorId').value);
  const data = getTable('donations').filter(dn => dn.Donor_Id === id);
  const output = document.getElementById('proc1Output');
  if (data.length === 0) {
    output.innerHTML = '<div style="color:#64748b;font-size:12px;padding:10px">No records found.</div>';
    return;
  }
  output.innerHTML = `<table class="data-table" style="font-size:11px">
    <thead><tr><th>ID</th><th>Amount</th><th>Date</th></tr></thead>
    <tbody>${data.map(dn => `<tr><td>${dn.Donation_Id}</td><td>PKR ${dn.Amount}</td><td>${dn.Date}</td></tr>`).join('')}</tbody>
  </table>`;
}

function execGetCampaignDetails() {
  const id = parseInt(document.getElementById('procCampaignId').value);
  const c = getTable('campaigns').find(x => x.Campaign_Id === id);
  const output = document.getElementById('proc2Output');
  if (!c) return;
  output.innerHTML = `<div style="padding:15px;background:rgba(255,255,255,0.03);border-radius:8px">
    <div style="font-weight:700;color:#f1f5f9;margin-bottom:5px">${c.Title}</div>
    <div style="font-size:12px;color:#94a3b8">Target: PKR ${c.collected_amount} (Target amount logic)</div>
    <div style="font-size:12px;color:#94a3b8">Dates: ${c.start_date} to ${c.end_date}</div>
  </div>`;
}

function updateFunctions() {
  const dId1 = parseInt(document.getElementById('funcDonorId1')?.value || 1);
  const dId2 = parseInt(document.getElementById('funcDonorId2')?.value || 1);
  const cId = parseInt(document.getElementById('funcCampaignId')?.value || 1);

  const dns = getTable('donations');
  const total = dns.filter(x => x.Donor_Id === dId1).reduce((s, x) => s + parseFloat(x.Amount), 0);
  const avg = dns.filter(x => x.Donor_Id === dId2);
  const avgVal = avg.length ? (avg.reduce((s, x) => s + parseFloat(x.Amount), 0) / avg.length) : 0;
  const cTotal = dns.filter(x => x.Campaign_Id === cId).reduce((s, x) => s + parseFloat(x.Amount), 0);

  const r1 = document.getElementById('funcRes1');
  const r2 = document.getElementById('funcRes2');
  const r3 = document.getElementById('funcRes3');

  if(r1) r1.textContent = `PKR ${total.toLocaleString()}`;
  if(r2) r2.textContent = `PKR ${avgVal.toLocaleString(undefined, {maximumFractionDigits:0})}`;
  if(r3) r3.textContent = `PKR ${cTotal.toLocaleString()}`;
}

// AGGREGATES: COUNT, SUM, AVG, MAX, MIN
function renderAggregates() {
  const donations = getTable('donations');
  const donors    = getTable('donors');
  const amounts   = donations.map(d=>parseFloat(d.Amount||0));
  const total     = amounts.reduce((s,v)=>s+v,0);
  const above3k   = donations.filter(d=>parseFloat(d.Amount)>3000).length;
  document.getElementById('aggGrid').innerHTML = [
    {label:'COUNT — Donors',    value: donors.length},
    {label:'COUNT — Donations', value: donations.length},
    {label:'SUM — Total',       value:'PKR '+total.toLocaleString()},
    {label:'AVG — Per Donation',value:'PKR '+(amounts.length?total/amounts.length:0).toFixed(0)},
    {label:'MAX — Highest',     value:'PKR '+(amounts.length?Math.max(...amounts):0).toLocaleString()},
    {label:'MIN — Lowest',      value:'PKR '+(amounts.length?Math.min(...amounts):0).toLocaleString()},
    {label:'COUNT — Above 3000',value: above3k},
  ].map(a=>`<div class="agg-card"><div class="agg-label">${a.label}</div><div class="agg-value">${a.value}</div></div>`).join('');
}

// GROUP BY donor and campaign
function renderGroupBy() {
  const donations = getTable('donations');
  const byDonor = {};
  donations.forEach(d => {
    const k = d.Donor_Id;
    if (!byDonor[k]) byDonor[k]={total:0,count:0};
    byDonor[k].total += parseFloat(d.Amount||0);
    byDonor[k].count++;
  });
  document.getElementById('grpDonorBody').innerHTML = Object.entries(byDonor)
    .sort((a,b)=>b[1].total-a[1].total)
    .map(([id,v])=>`<tr>
      <td>${getDonorName(parseInt(id))}</td>
      <td style="color:#a78bfa;font-weight:700">PKR ${v.total.toLocaleString()}</td>
      <td>PKR ${(v.total/v.count).toFixed(0)}</td>
    </tr>`).join('');

  const byCamp = {};
  donations.forEach(d => {
    const k = d.Campaign_Id;
    if (!byCamp[k]) byCamp[k]={total:0,count:0};
    byCamp[k].total += parseFloat(d.Amount||0);
    byCamp[k].count++;
  });
  document.getElementById('grpCampaignBody').innerHTML = Object.entries(byCamp)
    .filter(([,v])=>v.total>5000)
    .sort((a,b)=>b[1].total-a[1].total)
    .map(([id,v])=>`<tr>
      <td>${getCampaignTitle(parseInt(id))}</td>
      <td style="color:#34d399;font-weight:700">PKR ${v.total.toLocaleString()}</td>
      <td>${v.count}</td>
    </tr>`).join('');

  if (charts['chartGroupBy']) { charts['chartGroupBy'].destroy(); delete charts['chartGroupBy']; }
  const labels = Object.keys(byDonor).map(id=>getDonorName(parseInt(id)));
  const vals   = Object.values(byDonor).map(v=>v.total);
  charts['chartGroupBy'] = new Chart(document.getElementById('chartGroupBy'), {
    type:'bar',
    data:{ labels, datasets:[{label:'Total Donation per Donor (PKR)', data:vals, backgroundColor:'rgba(139,92,246,0.7)', borderRadius:6}] },
    options:{ plugins:{legend:{labels:{color:'#94a3b8'}}}, scales:{x:{ticks:{color:'#64748b'}},y:{ticks:{color:'#64748b'}}}, responsive:true }
  });
}

function renderAuditLog() {
  const data = getTable('donation_log');
  document.getElementById('auditLogBody').innerHTML = data.slice().reverse().map(l => `<tr>
    <td>${l.Log_Id}</td>
    <td>${l.Message}</td>
    <td style="color:#64748b">${l.Log_Time}</td>
  </tr>`).join('');
}

function clearAuditLog() {
  setTable('donation_log', []);
  renderAuditLog();
  showToast('Audit log cleared.');
}

// Update the trigger simulations in the CRUD hooks
const _origInsertRow = insertRow;
insertRow = function(table, row) {
  _origInsertRow(table, row);
  if (table === 'donations') {
    // trg_LogDonation simulation
    const logs = getTable('donation_log');
    logs.push({
      Log_Id: logs.length ? Math.max(...logs.map(l => l.Log_Id)) + 1 : 1,
      Message: `New Donation of PKR ${row.Amount} received from Donor ID ${row.Donor_Id}`,
      Log_Time: new Date().toLocaleString()
    });
    setTable('donation_log', logs);
  }
};


