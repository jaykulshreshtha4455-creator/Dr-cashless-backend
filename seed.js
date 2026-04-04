'use strict';

const mysql = require('mysql2/promise');

async function seed() {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST,
    port:     Number(process.env.DB_PORT) || 3306,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true,
  });

  console.log('[seed] Connected to DB');

  // ── States ──────────────────────────────────────────────────────────────────
  const states = [
    'Uttar Pradesh','Maharashtra','Delhi','Karnataka','Tamil Nadu',
    'Rajasthan','Gujarat','Madhya Pradesh','West Bengal','Telangana',
    'Andhra Pradesh','Punjab',
  ];

  for (const name of states) {
    await conn.execute(
      'INSERT IGNORE INTO states (name) VALUES (?)', [name]
    );
  }
  console.log('[seed] States done');

  // ── Districts ────────────────────────────────────────────────────────────────
  const districtData = [
    { state: 'Uttar Pradesh',  districts: ['Lucknow','Agra','Varanasi','Kanpur','Prayagraj'] },
    { state: 'Maharashtra',    districts: ['Mumbai','Pune','Nagpur','Nashik','Aurangabad'] },
    { state: 'Delhi',          districts: ['New Delhi','North Delhi','South Delhi','East Delhi','West Delhi'] },
    { state: 'Karnataka',      districts: ['Bengaluru Urban','Mysuru','Hubli-Dharwad','Mangaluru','Belagavi'] },
    { state: 'Tamil Nadu',     districts: ['Chennai','Coimbatore','Madurai','Salem','Tiruchirappalli'] },
    { state: 'Rajasthan',      districts: ['Jaipur','Jodhpur','Udaipur','Kota','Ajmer'] },
    { state: 'Gujarat',        districts: ['Ahmedabad','Surat','Vadodara','Rajkot','Bhavnagar'] },
    { state: 'Madhya Pradesh', districts: ['Bhopal','Indore','Gwalior','Jabalpur','Ujjain'] },
    { state: 'West Bengal',    districts: ['Kolkata','Howrah','North 24 Parganas','Darjeeling','Siliguri'] },
    { state: 'Telangana',      districts: ['Hyderabad','Warangal','Karimnagar','Nizamabad','Khammam'] },
    { state: 'Andhra Pradesh', districts: ['Visakhapatnam','Vijayawada','Guntur','Nellore','Kurnool'] },
    { state: 'Punjab',         districts: ['Ludhiana','Amritsar','Jalandhar','Patiala','Bathinda'] },
  ];

  for (const { state, districts } of districtData) {
    const [[stateRow]] = await conn.execute('SELECT id FROM states WHERE name=?', [state]);
    for (const d of districts) {
      await conn.execute(
        'INSERT IGNORE INTO districts (name, state_id) VALUES (?,?)', [d, stateRow.id]
      );
    }
  }
  console.log('[seed] Districts done');

  // ── Cities ───────────────────────────────────────────────────────────────────
  const cityData = [
    { district: 'Lucknow',        cities: ['Lucknow','Gomti Nagar','Hazratganj'] },
    { district: 'Agra',           cities: ['Agra','Firozabad'] },
    { district: 'Mumbai',         cities: ['Mumbai','Andheri','Bandra','Thane','Navi Mumbai'] },
    { district: 'Pune',           cities: ['Pune','Pimpri-Chinchwad','Hinjewadi'] },
    { district: 'New Delhi',      cities: ['Connaught Place','Dwarka','Rohini'] },
    { district: 'South Delhi',    cities: ['Saket','Hauz Khas','Lajpat Nagar'] },
    { district: 'Bengaluru Urban',cities: ['Bengaluru','Whitefield','Koramangala','Electronic City'] },
    { district: 'Chennai',        cities: ['Chennai','Anna Nagar','T Nagar','Velachery'] },
    { district: 'Jaipur',         cities: ['Jaipur','Malviya Nagar','Vaishali Nagar'] },
    { district: 'Ahmedabad',      cities: ['Ahmedabad','Satellite','Prahlad Nagar'] },
    { district: 'Bhopal',         cities: ['Bhopal','MP Nagar','Kolar Road'] },
    { district: 'Gwalior',        cities: ['Gwalior','Morar','Lashkar'] },
    { district: 'Indore',         cities: ['Indore','Vijay Nagar','Palasia'] },
    { district: 'Hyderabad',      cities: ['Hyderabad','Secunderabad','Gachibowli','Banjara Hills'] },
    { district: 'Kolkata',        cities: ['Kolkata','Salt Lake','New Town','Howrah'] },
  ];

  for (const { district, cities } of cityData) {
    const [[distRow]] = await conn.execute('SELECT id FROM districts WHERE name=?', [district]);
    if (!distRow) continue;
    for (const c of cities) {
      await conn.execute(
        'INSERT IGNORE INTO cities (name, district_id) VALUES (?,?)', [c, distRow.id]
      );
    }
  }
  console.log('[seed] Cities done');

  // ── Insurance Companies ───────────────────────────────────────────────────────
  const insurers = [
    'Star Health and Allied Insurance',
    'HDFC ERGO Health Insurance',
    'Niva Bupa Health Insurance',
    'Care Health Insurance',
    'Aditya Birla Health Insurance',
    'ManipalCigna Health Insurance',
    'SBI Health Insurance',
    'Tata AIG Health Insurance',
    'Bajaj Allianz Health Insurance',
    'New India Assurance',
    'United India Insurance',
    'Oriental Insurance',
    'National Insurance',
    'Reliance Health Insurance',
    'ICICI Lombard Health Insurance',
  ];

  for (const name of insurers) {
    await conn.execute(
      'INSERT IGNORE INTO insurance_companies (name) VALUES (?)', [name]
    );
  }
  console.log('[seed] Insurance companies done');

  // ── TPAs ──────────────────────────────────────────────────────────────────────
  const tpaData = [
    { tpa: 'Medi Assist India', insurer: 'Star Health and Allied Insurance' },
    { tpa: 'Vidal Health TPA',  insurer: 'HDFC ERGO Health Insurance' },
    { tpa: 'Health India TPA',  insurer: 'Niva Bupa Health Insurance' },
    { tpa: 'Paramount Health',  insurer: 'Care Health Insurance' },
    { tpa: 'East West Assist',  insurer: 'New India Assurance' },
  ];

  for (const { tpa, insurer } of tpaData) {
    const [[ins]] = await conn.execute('SELECT id FROM insurance_companies WHERE name=?', [insurer]);
    if (!ins) continue;
    await conn.execute(
      'INSERT IGNORE INTO tpas (name, insurance_company_id) VALUES (?,?)', [tpa, ins.id]
    );
  }
  console.log('[seed] TPAs done');

  // ── Specialities ──────────────────────────────────────────────────────────────
  const specialities = [
    { name: 'Cardiology',       category: 'Medical' },
    { name: 'Orthopaedics',     category: 'Surgical' },
    { name: 'Neurology',        category: 'Medical' },
    { name: 'Oncology',         category: 'Medical' },
    { name: 'Gynaecology',      category: 'Surgical' },
    { name: 'Paediatrics',      category: 'Medical' },
    { name: 'Dermatology',      category: 'Medical' },
    { name: 'Ophthalmology',    category: 'Surgical' },
    { name: 'ENT',              category: 'Surgical' },
    { name: 'Gastroenterology', category: 'Medical' },
  ];

  for (const { name, category } of specialities) {
    await conn.execute(
      'INSERT IGNORE INTO specialities (name, category) VALUES (?,?)', [name, category]
    );
  }
  console.log('[seed] Specialities done');

  // ── Hospitals ─────────────────────────────────────────────────────────────────
  const hospitalData = [
    { name: 'Apollo Hospital',           city: 'Chennai',     address: 'Greams Road, Chennai',          contact: '044-28290200' },
    { name: 'Fortis Hospital',           city: 'Bengaluru',   address: 'Bannerghatta Road, Bengaluru',  contact: '080-66214444' },
    { name: 'Max Super Speciality',      city: 'Saket',       address: 'Press Enclave Road, New Delhi', contact: '011-26515050' },
    { name: 'Medanta The Medicity',      city: 'Gurgaon',     address: 'Sector 38, Gurgaon',            contact: '0124-4141414' },
    { name: 'Kokilaben Hospital',        city: 'Mumbai',      address: 'Andheri West, Mumbai',          contact: '022-30999999' },
    { name: 'Narayana Health',           city: 'Bengaluru',   address: 'Hosur Road, Bengaluru',         contact: '080-71222222' },
    { name: 'AIIMS Delhi',               city: 'New Delhi',   address: 'Ansari Nagar, New Delhi',       contact: '011-26588500' },
    { name: 'Lilavati Hospital',         city: 'Bandra',      address: 'A Rd, Bandra West, Mumbai',     contact: '022-26751000' },
    { name: 'Ruby Hall Clinic',          city: 'Pune',        address: 'Sassoon Road, Pune',            contact: '020-26163391' },
    { name: 'Care Hospital',             city: 'Hyderabad',   address: 'Road No 1, Banjara Hills',      contact: '040-30418888' },
    { name: 'Manipal Hospital',          city: 'Bengaluru',   address: 'HAL Airport Road, Bengaluru',   contact: '080-25024444' },
    { name: 'Wockhardt Hospital',        city: 'Mumbai',      address: 'South Mumbai, Mumbai',          contact: '022-61784444' },
    { name: 'Jaypee Hospital',           city: 'Lucknow',     address: 'Gomti Nagar, Lucknow',          contact: '0522-4788888' },
    { name: 'Shalby Hospital',           city: 'Ahmedabad',   address: 'S G Highway, Ahmedabad',        contact: '079-40203000' },
    { name: 'Yashoda Hospital',          city: 'Hyderabad',   address: 'Secunderabad, Hyderabad',       contact: '040-45674567' },
    { name: 'KIMS Hospital',             city: 'Hyderabad',   address: 'Minister Road, Secunderabad',   contact: '040-44885000' },
    { name: 'Bombay Hospital',           city: 'Mumbai',      address: 'Marine Lines, Mumbai',          contact: '022-22067676' },
    { name: 'Santokba Durlabhji',        city: 'Jaipur',      address: 'Bhawani Singh Marg, Jaipur',    contact: '0141-2566251' },
    { name: 'Birla Hospital',            city: 'Gwalior',     address: 'Maharaj Puram, Gwalior',        contact: '0751-4077777' },
    { name: 'Choithram Hospital',        city: 'Indore',      address: 'Manik Bagh Road, Indore',       contact: '0731-2362121' },
    { name: 'Bansal Hospital',           city: 'Bhopal',      address: 'C Sector, Shahpura, Bhopal',    contact: '0755-4069999' },
    { name: 'AIIMS Bhopal',              city: 'Bhopal',      address: 'Saket Nagar, Bhopal',           contact: '0755-2672335' },
    { name: 'Aakash Healthcare',         city: 'Dwarka',      address: 'Sector 3, Dwarka, New Delhi',   contact: '011-45444444' },
    { name: 'Columbia Asia Hospital',    city: 'Kolkata',     address: 'Salt Lake, Kolkata',            contact: '033-66520000' },
    { name: 'Tata Medical Center',       city: 'New Town',    address: 'New Town, Kolkata',             contact: '033-66057000' },
  ];

  for (const h of hospitalData) {
    const [[cityRow]] = await conn.execute('SELECT id FROM cities WHERE name=?', [h.city]);
    if (!cityRow) { console.log(`[seed] City not found: ${h.city}`); continue; }
    await conn.execute(
      `INSERT IGNORE INTO hospitals (name, city_id, address, contact_number, is_cashless, is_active)
       VALUES (?,?,?,?,1,1)`,
      [h.name, cityRow.id, h.address, h.contact]
    );
  }
  console.log('[seed] Hospitals done');

  await conn.end();
  console.log('[seed] ✅ All done!');
}

seed().catch(err => {
  console.error('[seed] Fatal error:', err.message);
  process.exit(1);
});
