// ========== DATA SEED (mirrors SQL INSERT statements) ==========
const SEED = {
  donors: [
    { Donor_Id: 1, Name: 'Ali', Email: 'ali@gmail.com', Phone_no: '03001234567', Address: 'Lahore' },
    { Donor_Id: 2, Name: 'Sara', Email: 'sara@gmail.com', Phone_no: '03011234567', Address: 'Karachi' },
    { Donor_Id: 3, Name: 'Hassan', Email: 'hassan@gmail.com', Phone_no: '03021234567', Address: 'Islamabad' },
    { Donor_Id: 4, Name: 'Ayesha', Email: 'ayesha@gmail.com', Phone_no: '03031234567', Address: 'Faisalabad' },
    { Donor_Id: 5, Name: 'Usman', Email: 'usman@gmail.com', Phone_no: '03041234567', Address: 'Multan' },
    { Donor_Id: 6, Name: 'Zainab', Email: 'zainab@gmail.com', Phone_no: '03051234567', Address: 'Peshawar' }
  ],
  organizations: [
    { Organ_Id: 1, Name: 'Helping Hands', Email: 'hh@gmail.com', Registration_no: 'REG101' },
    { Organ_Id: 2, Name: 'Care Org', Email: 'care@gmail.com', Registration_no: 'REG102' },
    { Organ_Id: 3, Name: 'Hope Aid', Email: 'hope@gmail.com', Registration_no: 'REG103' },
    { Organ_Id: 4, Name: 'Relief PK', Email: 'relief@gmail.com', Registration_no: 'REG104' },
    { Organ_Id: 5, Name: 'Bright Future', Email: 'future@gmail.com', Registration_no: 'REG105' },
    { Organ_Id: 6, Name: 'Human Support', Email: 'human@gmail.com', Registration_no: 'REG106' }
  ],
  admins: [
    { Admin_Id: 1, Name: 'Ali Admin', Email: 'aliadmin@gmail.com', Phone_no: '03110000001' },
    { Admin_Id: 2, Name: 'Sara Admin', Email: 'saraadmin@gmail.com', Phone_no: '03110000002' },
    { Admin_Id: 3, Name: 'Hassan Admin', Email: 'hassanadmin@gmail.com', Phone_no: '03110000003' },
    { Admin_Id: 4, Name: 'Ayesha Admin', Email: 'ayeshaadmin@gmail.com', Phone_no: '03110000004' },
    { Admin_Id: 5, Name: 'Usman Admin', Email: 'usmanadmin@gmail.com', Phone_no: '03110000005' },
    { Admin_Id: 6, Name: 'Zainab Admin', Email: 'zainabadmin@gmail.com', Phone_no: '03110000006' }
  ],
  campaigns: [
    { Campaign_Id: 1, Organ_Id: 1, Title: 'Flood Relief', collected_amount: 50000, start_date: '2026-01-01', end_date: '2026-03-01' },
    { Campaign_Id: 2, Organ_Id: 2, Title: 'Education Support', collected_amount: 30000, start_date: '2026-01-05', end_date: '2026-04-01' },
    { Campaign_Id: 3, Organ_Id: 3, Title: 'Health Care Drive', collected_amount: 40000, start_date: '2026-02-01', end_date: '2026-05-01' },
    { Campaign_Id: 4, Organ_Id: 4, Title: 'Food Distribution', collected_amount: 25000, start_date: '2026-02-10', end_date: '2026-03-30' },
    { Campaign_Id: 5, Organ_Id: 5, Title: 'Tree Plantation', collected_amount: 15000, start_date: '2026-03-01', end_date: '2026-06-01' },
    { Campaign_Id: 6, Organ_Id: 6, Title: 'Orphan Support', collected_amount: 20000, start_date: '2026-03-05', end_date: '2026-07-01' }
  ],
  donations: [
    { Donation_Id: 1, Donor_Id: 1, Campaign_Id: 1, Amount: 5000, Date: '2026-01-10', Payment_date: '2026-01-10' },
    { Donation_Id: 2, Donor_Id: 2, Campaign_Id: 2, Amount: 3000, Date: '2026-01-12', Payment_date: '2026-01-12' },
    { Donation_Id: 3, Donor_Id: 3, Campaign_Id: 3, Amount: 7000, Date: '2026-02-05', Payment_date: '2026-02-05' },
    { Donation_Id: 4, Donor_Id: 4, Campaign_Id: 4, Amount: 2000, Date: '2026-02-15', Payment_date: '2026-02-15' },
    { Donation_Id: 5, Donor_Id: 5, Campaign_Id: 5, Amount: 1000, Date: '2026-03-02', Payment_date: '2026-03-02' },
    { Donation_Id: 6, Donor_Id: 6, Campaign_Id: 1, Amount: 4000, Date: '2026-03-05', Payment_date: '2026-03-05' }
  ],
  payments: [
    { Pay_Id: 1, Type: 'Card', Status: 'Completed', Time: '10:30:00' },
    { Pay_Id: 2, Type: 'Cash', Status: 'Completed', Time: '11:00:00' },
    { Pay_Id: 3, Type: 'Online', Status: 'Pending', Time: '12:15:00' },
    { Pay_Id: 4, Type: 'Card', Status: 'Completed', Time: '01:20:00' },
    { Pay_Id: 5, Type: 'Bank', Status: 'Completed', Time: '02:45:00' },
    { Pay_Id: 6, Type: 'Online', Status: 'Completed', Time: '03:10:00' }
  ],
  transactions: [
    { Trans_Id: 1, Donation_Id: 1, Pay_Id: 1, Status: 'Success', Timestamp: '2026-01-10T10:30:00' },
    { Trans_Id: 2, Donation_Id: 2, Pay_Id: 2, Status: 'Success', Timestamp: '2026-01-12T11:00:00' },
    { Trans_Id: 3, Donation_Id: 3, Pay_Id: 3, Status: 'Pending', Timestamp: '2026-02-05T12:15:00' },
    { Trans_Id: 4, Donation_Id: 4, Pay_Id: 4, Status: 'Success', Timestamp: '2026-02-15T01:20:00' },
    { Trans_Id: 5, Donation_Id: 5, Pay_Id: 5, Status: 'Success', Timestamp: '2026-03-02T02:45:00' },
    { Trans_Id: 6, Donation_Id: 6, Pay_Id: 6, Status: 'Success', Timestamp: '2026-03-05T03:10:00' }
  ],
  feedback: [
    { Feedback_Id: 1, Donor_Id: 1, Campaign_Id: 1, Messages: 'Great work', Rating: 5 },
    { Feedback_Id: 2, Donor_Id: 2, Campaign_Id: 2, Messages: 'Very helpful', Rating: 4 },
    { Feedback_Id: 3, Donor_Id: 3, Campaign_Id: 3, Messages: 'Good effort', Rating: 5 },
    { Feedback_Id: 4, Donor_Id: 4, Campaign_Id: 4, Messages: 'Satisfied', Rating: 4 },
    { Feedback_Id: 5, Donor_Id: 5, Campaign_Id: 5, Messages: 'Excellent service', Rating: 5 },
    { Feedback_Id: 6, Donor_Id: 6, Campaign_Id: 1, Messages: 'Well managed campaign', Rating: 5 }
  ],
  notifications: [
    { Not_Id: 1, Donor_Id: 1, Message: 'Campaign started', Date: '2026-01-01', Time: '09:00:00' },
    { Not_Id: 2, Donor_Id: 2, Message: 'New donation received', Date: '2026-01-12', Time: '10:00:00' },
    { Not_Id: 3, Donor_Id: 3, Message: 'Update available', Date: '2026-02-01', Time: '11:00:00' },
    { Not_Id: 4, Donor_Id: 4, Message: 'Thank you for donation', Date: '2026-02-15', Time: '12:00:00' },
    { Not_Id: 5, Donor_Id: 5, Message: 'Campaign ending soon', Date: '2026-03-01', Time: '13:00:00' },
    { Not_Id: 6, Donor_Id: 6, Message: 'New campaign launched', Date: '2026-03-05', Time: '14:00:00' }
  ],
  beneficiaries: [
    { Benef_Id: 1, Campaign_Id: 1, Name: 'Flood Victims', Need_description: 'Need shelter and food' },
    { Benef_Id: 2, Campaign_Id: 2, Name: 'Students', Need_description: 'Need educational support' },
    { Benef_Id: 3, Campaign_Id: 3, Name: 'Patients', Need_description: 'Need medical treatment' },
    { Benef_Id: 4, Campaign_Id: 4, Name: 'Poor Families', Need_description: 'Need food supplies' },
    { Benef_Id: 5, Campaign_Id: 5, Name: 'Environment', Need_description: 'Need tree plantation support' },
    { Benef_Id: 6, Campaign_Id: 1, Name: 'Orphans', Need_description: 'Need care and basic facilities' }
  ],
  reports: [
    { Report_Id: 1, Campaign_Id: 1, Total_amount: 50000, Expenses: 20000 },
    { Report_Id: 2, Campaign_Id: 2, Total_amount: 30000, Expenses: 12000 },
    { Report_Id: 3, Campaign_Id: 3, Total_amount: 40000, Expenses: 15000 },
    { Report_Id: 4, Campaign_Id: 4, Total_amount: 25000, Expenses: 8000 },
    { Report_Id: 5, Campaign_Id: 5, Total_amount: 15000, Expenses: 5000 },
    { Report_Id: 6, Campaign_Id: 1, Total_amount: 60000, Expenses: 25000 }
  ],
  campaign_updates: [
    { Update_Id: 1, Campaign_Id: 1, Update_text: 'Flood relief started', Update_date: '2026-01-02' },
    { Update_Id: 2, Campaign_Id: 2, Update_text: 'Funds collection ongoing', Update_date: '2026-01-10' },
    { Update_Id: 3, Campaign_Id: 3, Update_text: 'Medical camp active', Update_date: '2026-02-05' },
    { Update_Id: 4, Campaign_Id: 4, Update_text: 'Food distribution completed', Update_date: '2026-02-20' },
    { Update_Id: 5, Campaign_Id: 5, Update_text: 'Tree plantation drive started', Update_date: '2026-03-10' },
    { Update_Id: 6, Campaign_Id: 1, Update_text: 'More donations received', Update_date: '2026-03-15' }
  ],
  admins: [
    { Admin_Id: 1, Name: 'Ali Admin', Email: 'aliadmin@gmail.com', Phone_no: '03110000001' },
    { Admin_Id: 2, Name: 'Sara Admin', Email: 'saraadmin@gmail.com', Phone_no: '03110000002' },
    { Admin_Id: 3, Name: 'Hassan Admin', Email: 'hassanadmin@gmail.com', Phone_no: '03110000003' },
    { Admin_Id: 4, Name: 'Ayesha Admin', Email: 'ayeshaadmin@gmail.com', Phone_no: '03110000004' },
    { Admin_Id: 5, Name: 'Usman Admin', Email: 'usmanadmin@gmail.com', Phone_no: '03110000005' },
    { Admin_Id: 6, Name: 'Zainab Admin', Email: 'zainabadmin@gmail.com', Phone_no: '03110000006' }
  ],
  donation_log: [
    { Log_Id: 1, Message: 'System Initialized', Log_Time: new Date().toLocaleString() }
  ]
};

// ========== LOCAL STORAGE DB ==========
const KEYS = {
  donors: 'cdms_donors', organizations: 'cdms_organizations', admins: 'cdms_admins',
  campaigns: 'cdms_campaigns', donations: 'cdms_donations', payments: 'cdms_payments',
  transactions: 'cdms_transactions', feedback: 'cdms_feedback', notifications: 'cdms_notifications',
  beneficiaries: 'cdms_beneficiaries', reports: 'cdms_reports', campaign_updates: 'cdms_campaign_updates',
  donation_log: 'cdms_donation_log'
};

function initDB() {
  for (const [table, key] of Object.entries(KEYS)) {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify(SEED[table] || []));
    }
  }
}

function getTable(table) { return JSON.parse(localStorage.getItem(KEYS[table]) || '[]'); }
function setTable(table, data) { localStorage.setItem(KEYS[table], JSON.stringify(data)); }
function insertRow(table, row) { const d = getTable(table); d.push(row); setTable(table, d); }
function updateRow(table, pkCol, pkVal, row) {
  const d = getTable(table);
  const idx = d.findIndex(r => r[pkCol] === pkVal);
  if (idx !== -1) d[idx] = row;
  setTable(table, d);
}
function deleteRow(table, pkCol, pkVal) {
  setTable(table, getTable(table).filter(r => r[pkCol] !== pkVal));
}
function nextId(table, pkCol) {
  const d = getTable(table);
  return d.length ? Math.max(...d.map(r => r[pkCol])) + 1 : 1;
}

// Helpers
function getDonorName(id) { return (getTable('donors').find(r => r.Donor_Id === id) || {}).Name || id; }
function getOrgName(id) { return (getTable('organizations').find(r => r.Organ_Id === id) || {}).Name || id; }
function getCampaignTitle(id) { return (getTable('campaigns').find(r => r.Campaign_Id === id) || {}).Title || id; }
