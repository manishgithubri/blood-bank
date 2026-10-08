require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Donor = require('./models/Donor');
const BloodRequest = require('./models/BloodRequest');
const Donation = require('./models/Donation');
const Hospital = require('./models/Hospital');
const Inventory = require('./models/Inventory');
const AuditLog = require('./models/AuditLog');

const seedData = async () => {
  try {
    console.log('[Seed] Connecting to database...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('[Seed] Connected to MongoDB.');

    // Clear existing data
    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Donor.deleteMany({}),
      BloodRequest.deleteMany({}),
      Donation.deleteMany({}),
      Hospital.deleteMany({}),
      Inventory.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);

    // 1. Create Users
    console.log('[Seed] Creating Users...');
    const adminUser = await User.create({
      name: 'Dr. Sarah Jenkins',
      email: 'admin@bloodbank.org',
      password: 'adminpassword123',
      phone: '+1-555-0199',
      role: 'admin',
    });

    const donorUsersData = [
      {
        name: 'Marcus Vance',
        email: 'marcus.donor@example.com',
        password: 'donorpassword123',
        phone: '+1-555-0101',
        role: 'donor',
      },
      {
        name: 'Elena Rostova',
        email: 'elena.donor@example.com',
        password: 'donorpassword123',
        phone: '+1-555-0102',
        role: 'donor',
      },
      {
        name: 'Priya Sharma',
        email: 'priya.donor@example.com',
        password: 'donorpassword123',
        phone: '+1-555-0103',
        role: 'donor',
      },
      {
        name: 'Alexander Hayes',
        email: 'alex.donor@example.com',
        password: 'donorpassword123',
        phone: '+1-555-0104',
        role: 'donor',
      },
      {
        name: 'Emily Watson',
        email: 'emily.donor@example.com',
        password: 'donorpassword123',
        phone: '+1-555-0105',
        role: 'donor',
      },
      {
        name: 'David Kim',
        email: 'david.donor@example.com',
        password: 'donorpassword123',
        phone: '+1-555-0106',
        role: 'donor',
      },
      {
        name: 'Zoe Campbell',
        email: 'zoe.donor@example.com',
        password: 'donorpassword123',
        phone: '+1-555-0107',
        role: 'donor',
      },
      {
        name: 'Carlos Mendez',
        email: 'carlos.donor@example.com',
        password: 'donorpassword123',
        phone: '+1-555-0108',
        role: 'donor',
      },
    ];

    const donorUsers = await User.create(donorUsersData);

    const receiverUsersData = [
      {
        name: 'Michael Chen',
        email: 'michael.receiver@example.com',
        password: 'receiverpassword123',
        phone: '+1-555-0201',
        role: 'receiver',
      },
      {
        name: 'Anita Patel',
        email: 'anita.receiver@example.com',
        password: 'receiverpassword123',
        phone: '+1-555-0202',
        role: 'receiver',
      },
      {
        name: 'Robert Miller',
        email: 'robert.receiver@example.com',
        password: 'receiverpassword123',
        phone: '+1-555-0203',
        role: 'receiver',
      },
    ];

    const receiverUsers = await User.create(receiverUsersData);

    // 2. Create Donors profiles
    console.log('[Seed] Creating Donor profiles...');
    const donorsList = [
      {
        userId: donorUsers[0]._id,
        bloodGroup: 'O-', // Universal donor
        age: 29,
        gender: 'Male',
        location: 'Downtown Metro',
        address: '450 Pine Ave, Downtown',
        lastDonationDate: new Date('2026-08-15'),
        available: true,
        verified: true,
        totalDonations: 6,
      },
      {
        userId: donorUsers[1]._id,
        bloodGroup: 'O+',
        age: 34,
        gender: 'Female',
        location: 'North Hills',
        address: '128 Highland Drive, North Hills',
        lastDonationDate: new Date('2026-07-20'),
        available: true,
        verified: true,
        totalDonations: 4,
      },
      {
        userId: donorUsers[2]._id,
        bloodGroup: 'A+',
        age: 26,
        gender: 'Female',
        location: 'Downtown Metro',
        address: '77 Market Street, Downtown',
        lastDonationDate: new Date('2026-09-02'),
        available: true,
        verified: true,
        totalDonations: 3,
      },
      {
        userId: donorUsers[3]._id,
        bloodGroup: 'A-',
        age: 38,
        gender: 'Male',
        location: 'Westside Medical District',
        address: '302 Orchard Way, Westside',
        lastDonationDate: new Date('2026-06-10'),
        available: true,
        verified: false,
        totalDonations: 2,
      },
      {
        userId: donorUsers[4]._id,
        bloodGroup: 'B+',
        age: 23,
        gender: 'Female',
        location: 'Downtown Metro',
        address: '88 River Street, Downtown',
        lastDonationDate: new Date('2026-08-30'),
        available: true,
        verified: true,
        totalDonations: 5,
      },
      {
        userId: donorUsers[5]._id,
        bloodGroup: 'B-',
        age: 41,
        gender: 'Male',
        location: 'North Hills',
        address: '914 Summit Ridge, North Hills',
        lastDonationDate: new Date('2026-05-18'),
        available: false, // Currently taking rest
        verified: true,
        totalDonations: 8,
      },
      {
        userId: donorUsers[6]._id,
        bloodGroup: 'AB+',
        age: 31,
        gender: 'Female',
        location: 'Westside Medical District',
        address: '512 Cedar Lane, Westside',
        lastDonationDate: new Date('2026-09-12'),
        available: true,
        verified: true,
        totalDonations: 2,
      },
      {
        userId: donorUsers[7]._id,
        bloodGroup: 'AB-',
        age: 28,
        gender: 'Male',
        location: 'East Coast Harbor',
        address: '67 Harbor Blvd, East Coast',
        lastDonationDate: new Date('2026-04-05'),
        available: true,
        verified: false,
        totalDonations: 1,
      },
    ];

    const donors = await Donor.create(donorsList);

    // 3. Create Hospitals
    console.log('[Seed] Creating Hospitals...');
    const hospitals = await Hospital.create([
      {
        name: 'Central Metropolitan Hospital & Trauma Center',
        location: 'Downtown Metro',
        address: '1000 Health Sciences Way, Downtown Metro',
        phone: '+1-555-4001',
        email: 'intake@metrocentralhospital.org',
        verified: true,
      },
      {
        name: 'St. Jude Blood & Specialized Surgery Hospital',
        location: 'Westside Medical District',
        address: '220 Mercy Blvd, Westside',
        phone: '+1-555-4002',
        email: 'bloodcenter@stjudehealth.org',
        verified: true,
      },
      {
        name: 'North Hills Community Medical Hospital',
        location: 'North Hills',
        address: '88 Valley View Road, North Hills',
        phone: '+1-555-4003',
        email: 'info@northhillsmed.org',
        verified: true,
      },
      {
        name: 'City General Blood Bank & Transfusion Clinic',
        location: 'Downtown Metro',
        address: '344 5th Avenue, Downtown Metro',
        phone: '+1-555-4004',
        email: 'donations@citybloodbank.org',
        verified: true,
      },
      {
        name: 'Apex Super Specialty Children Hospital',
        location: 'East Coast Harbor',
        address: '91 Ocean View Parkway, East Coast',
        phone: '+1-555-4005',
        email: 'pediatrics@apexhealth.org',
        verified: true,
      },
    ]);

    // 4. Create Blood Inventory
    console.log('[Seed] Creating Inventory...');
    const inventoryData = [
      // Central Blood Bank
      { bloodGroup: 'O-', availableUnits: 12, location: 'Central Blood Bank' },
      { bloodGroup: 'O+', availableUnits: 38, location: 'Central Blood Bank' },
      { bloodGroup: 'A+', availableUnits: 25, location: 'Central Blood Bank' },
      { bloodGroup: 'A-', availableUnits: 9, location: 'Central Blood Bank' },
      { bloodGroup: 'B+', availableUnits: 22, location: 'Central Blood Bank' },
      { bloodGroup: 'B-', availableUnits: 6, location: 'Central Blood Bank' },
      { bloodGroup: 'AB+', availableUnits: 14, location: 'Central Blood Bank' },
      { bloodGroup: 'AB-', availableUnits: 4, location: 'Central Blood Bank' },

      // Westside Medical Center
      { bloodGroup: 'O-', availableUnits: 5, location: 'Westside Medical Center' },
      { bloodGroup: 'O+', availableUnits: 18, location: 'Westside Medical Center' },
      { bloodGroup: 'A+', availableUnits: 15, location: 'Westside Medical Center' },
      { bloodGroup: 'B+', availableUnits: 12, location: 'Westside Medical Center' },
      { bloodGroup: 'AB+', availableUnits: 7, location: 'Westside Medical Center' },

      // North Hills Hospital
      { bloodGroup: 'O+', availableUnits: 14, location: 'North Hills Hospital' },
      { bloodGroup: 'A+', availableUnits: 11, location: 'North Hills Hospital' },
      { bloodGroup: 'B+', availableUnits: 8, location: 'North Hills Hospital' },
    ];

    await Inventory.create(inventoryData);

    // 5. Create Blood Requests
    console.log('[Seed] Creating Blood Requests...');
    const bloodRequests = await BloodRequest.create([
      {
        requesterId: receiverUsers[0]._id,
        bloodGroup: 'O-',
        unitsRequired: 3,
        hospitalName: 'Central Metropolitan Hospital & Trauma Center',
        location: 'Downtown Metro',
        urgency: 'Emergency',
        requiredDate: new Date('2026-10-09'),
        contactNumber: '+1-555-0201',
        reason: 'Acute Hemorrhage from severe highway multi-vehicle collision trauma',
        status: 'Pending',
      },
      {
        requesterId: receiverUsers[1]._id,
        bloodGroup: 'B+',
        unitsRequired: 2,
        hospitalName: 'St. Jude Blood & Specialized Surgery Hospital',
        location: 'Westside Medical District',
        urgency: 'Urgent',
        requiredDate: new Date('2026-10-11'),
        contactNumber: '+1-555-0202',
        reason: 'Scheduled Cardiac Bypass operation needing typed packed red cells on standby',
        status: 'Pending',
      },
      {
        requesterId: receiverUsers[2]._id,
        bloodGroup: 'A+',
        unitsRequired: 1,
        hospitalName: 'North Hills Community Medical Hospital',
        location: 'North Hills',
        urgency: 'Normal',
        requiredDate: new Date('2026-10-15'),
        contactNumber: '+1-555-0203',
        reason: 'Chronic severe anemia regular transfusion protocol',
        status: 'Approved',
      },
      {
        requesterId: receiverUsers[0]._id,
        bloodGroup: 'AB+',
        unitsRequired: 2,
        hospitalName: 'City General Blood Bank & Transfusion Clinic',
        location: 'Downtown Metro',
        urgency: 'Normal',
        requiredDate: new Date('2026-09-20'),
        contactNumber: '+1-555-0201',
        reason: 'Orthopedic joint reconstruction surgery reserve',
        status: 'Fulfilled',
      },
    ]);

    // 6. Create Historical Donations
    console.log('[Seed] Creating Donation records...');
    const donationRecords = [
      // 2026 Monthly Donations
      {
        donorId: donors[0]._id,
        bloodGroup: 'O-',
        units: 1,
        donationDate: new Date('2026-04-12'),
        hospitalName: 'Central Metropolitan Hospital & Trauma Center',
        status: 'Completed',
      },
      {
        donorId: donors[1]._id,
        bloodGroup: 'O+',
        units: 1,
        donationDate: new Date('2026-05-10'),
        hospitalName: 'City General Blood Bank & Transfusion Clinic',
        status: 'Completed',
      },
      {
        donorId: donors[2]._id,
        bloodGroup: 'A+',
        units: 2,
        donationDate: new Date('2026-06-18'),
        hospitalName: 'Central Metropolitan Hospital & Trauma Center',
        status: 'Completed',
      },
      {
        donorId: donors[4]._id,
        bloodGroup: 'B+',
        units: 1,
        donationDate: new Date('2026-07-04'),
        hospitalName: 'North Hills Community Medical Hospital',
        status: 'Completed',
      },
      {
        donorId: donors[0]._id,
        bloodGroup: 'O-',
        units: 1,
        donationDate: new Date('2026-08-15'),
        hospitalName: 'Central Metropolitan Hospital & Trauma Center',
        status: 'Completed',
      },
      {
        donorId: donors[2]._id,
        bloodGroup: 'A+',
        units: 1,
        donationDate: new Date('2026-09-02'),
        hospitalName: 'St. Jude Blood & Specialized Surgery Hospital',
        status: 'Completed',
      },
      {
        donorId: donors[6]._id,
        bloodGroup: 'AB+',
        units: 1,
        donationDate: new Date('2026-09-12'),
        hospitalName: 'City General Blood Bank & Transfusion Clinic',
        status: 'Completed',
      },
      {
        donorId: donors[4]._id,
        bloodGroup: 'B+',
        units: 1,
        donationDate: new Date('2026-10-02'),
        hospitalName: 'North Hills Community Medical Hospital',
        status: 'Completed',
      },
      {
        donorId: donors[1]._id,
        bloodGroup: 'O+',
        units: 1,
        donationDate: new Date('2026-10-18'),
        hospitalName: 'Central Metropolitan Hospital & Trauma Center',
        status: 'Scheduled',
      },
    ];

    await Donation.create(donationRecords);

    // 7. Create Audit Logs
    console.log('[Seed] Creating Audit History logs...');
    await AuditLog.create([
      {
        userId: adminUser._id,
        action: 'SYSTEM_INITIALIZED',
        entityType: 'System',
        description: 'Blood Donation & Availability Management System initialized with default master configuration',
        createdAt: new Date('2026-04-01'),
      },
      {
        userId: adminUser._id,
        action: 'DONOR_VERIFIED',
        entityType: 'Donor',
        entityId: donors[0]._id,
        description: 'Donor Marcus Vance (O-) verified after medical health screening',
        createdAt: new Date('2026-04-10'),
      },
      {
        userId: donorUsers[0]._id,
        action: 'DONATION_RECORDED',
        entityType: 'Donation',
        description: 'Marcus Vance completed 1 unit donation of O- at Central Metropolitan Hospital',
        createdAt: new Date('2026-08-15'),
      },
      {
        userId: receiverUsers[0]._id,
        action: 'BLOOD_REQUEST_CREATED',
        entityType: 'BloodRequest',
        entityId: bloodRequests[0]._id,
        description: 'Emergency blood request created for 3 units of O- at Central Metropolitan Hospital',
        createdAt: new Date('2026-10-08'),
      },
    ]);

    console.log('[Seed] Database seeded successfully!');
    console.log('====================================================');
    console.log('DEMO ACCOUNTS READY:');
    console.log('1. Admin:    admin@bloodbank.org         / adminpassword123');
    console.log('2. Donor:    marcus.donor@example.com    / donorpassword123 (O-)');
    console.log('3. Donor:    priya.donor@example.com     / donorpassword123 (A+)');
    console.log('4. Receiver: michael.receiver@example.com / receiverpassword123');
    console.log('====================================================');

    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
};

seedData();
