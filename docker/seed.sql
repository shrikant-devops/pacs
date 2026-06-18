-- Enterprise PACS seed data
-- Passwords: admin=admin123, radiologist/dr.patel=rad123, others=tech123

INSERT INTO hospitals (name, type, address, city, country, phone, email, status, storage_quota_gb, used_storage_gb)
VALUES
  ('Metro General Hospital',  'hospital',          '123 Medical Drive',      'New York',    'USA', '+1-212-555-0100', 'admin@metrogeneral.com', 'active', 2000, 412.5),
  ('City Diagnostic Center',  'diagnostic_center', '456 Health Ave',          'Chicago',     'USA', '+1-312-555-0200', 'info@citydiag.com',      'active', 1000, 187.3),
  ('Sunrise Imaging',         'imaging_center',    '789 Radiology Blvd',      'Los Angeles', 'USA', '+1-310-555-0300', 'contact@sunriseimaging.com', 'active', 500, 89.7)
ON CONFLICT DO NOTHING;

INSERT INTO users (username, email, password_hash, first_name, last_name, role, hospital_id, specialization, phone, status)
VALUES
  ('admin',       'admin@pacs.com',      '$2b$10$DPmo0w2ygf3aC9M8mMTOB.439YtxCIZri9RScz4Xyf8UlFFNEKtTi', 'System',  'Administrator', 'super_admin',     NULL, NULL,                  '+1-555-0001', 'active'),
  ('radiologist', 'rad@pacs.com',        '$2b$10$J2Sm4Juj3RLOEKnE0Ia/I.NaQL4r8pCIEMYilEP7bJdxNaFZvF0N6', 'Dr. Sarah','Chen',          'radiologist',     1,    'Diagnostic Radiology', '+1-555-0002', 'active'),
  ('technician',  'tech@pacs.com',       '$2b$10$OkMzvSG5snMNeJ9PNZjrZeddl81A1KXM3gG/YeoJuw1yxY0s9yX52', 'James',   'Wilson',         'technician',      1,    NULL,                  '+1-555-0003', 'active'),
  ('dr.patel',    'patel@pacs.com',      '$2b$10$J2Sm4Juj3RLOEKnE0Ia/I.NaQL4r8pCIEMYilEP7bJdxNaFZvF0N6', 'Dr. Ravi','Patel',          'radiologist',     1,    'Neuroradiology',       '+1-555-0004', 'active'),
  ('dr.morgan',   'morgan@pacs.com',     '$2b$10$OkMzvSG5snMNeJ9PNZjrZeddl81A1KXM3gG/YeoJuw1yxY0s9yX52', 'Dr. Lisa','Morgan',         'referring_doctor',2,    'Internal Medicine',    '+1-555-0005', 'active'),
  ('reception1',  'reception@pacs.com',  '$2b$10$OkMzvSG5snMNeJ9PNZjrZeddl81A1KXM3gG/YeoJuw1yxY0s9yX52', 'Maria',   'Garcia',         'receptionist',    1,    NULL,                  '+1-555-0006', 'active'),
  ('hadmin',      'hadmin@metro.com',    '$2b$10$OkMzvSG5snMNeJ9PNZjrZeddl81A1KXM3gG/YeoJuw1yxY0s9yX52', 'Robert',  'Kim',            'hospital_admin',  1,    NULL,                  '+1-555-0007', 'active')
ON CONFLICT DO NOTHING;

INSERT INTO patients (uhid, first_name, last_name, date_of_birth, gender, phone, email, address, blood_group, insurance_provider, hospital_id, status)
VALUES
  ('UHTEST001','John',    'Anderson','1965-03-12','male',  '+1-555-1001','john.anderson@email.com','42 Oak Street, NY 10001',    'A+','Blue Cross',   1,'active'),
  ('UHTEST002','Maria',   'Rodriguez','1978-07-24','female','+1-555-1002','maria.r@email.com',     '88 Pine Ave, NY 10002',       'O+','Aetna',         1,'active'),
  ('UHTEST003','David',   'Thompson','1952-11-05','male',  '+1-555-1003','dthompson@email.com',   '15 Elm Rd, Chicago 60601',    'B+','United Health', 2,'active'),
  ('UHTEST004','Susan',   'Williams','1983-01-30','female','+1-555-1004','swilliams@email.com',   '203 Maple Blvd, Chicago 60602','AB-','Cigna',        2,'active'),
  ('UHTEST005','Robert',  'Kim',      '1970-09-18','male',  '+1-555-1005','rkim@email.com',        '57 Cedar Lane, LA 90001',     'O-','Kaiser',        3,'active'),
  ('UHTEST006','Emily',   'Chen',     '1990-04-07','female','+1-555-1006','echen@email.com',       '321 Birch St, LA 90002',      'A-','Humana',        3,'active'),
  ('UHTEST007','Michael', 'Johnson',  '1945-12-20','male',  '+1-555-1007','mjohnson@email.com',   '99 Walnut Ave, NY 10003',     'B-','Medicare',      1,'active'),
  ('UHTEST008','Jennifer','Davis',    '1988-06-15','female','+1-555-1008','jdavis@email.com',     '12 Spruce Dr, Chicago 60603', 'A+','Blue Shield',   2,'active')
ON CONFLICT DO NOTHING;

INSERT INTO studies (study_uid, patient_id, hospital_id, modality, body_part, description, referring_physician, assigned_radiologist_id, status, priority, number_of_images, number_of_series, study_date, accession_number, clinical_history)
VALUES
  ('2.25.001001001',1,1,'CT', 'CHEST',      'CT Chest with contrast',           'Dr. Lisa Morgan', 2,'in_progress','urgent',   312,4,CURRENT_DATE,          'ACC-001','Persistent cough, fever for 2 weeks'),
  ('2.25.001001002',2,1,'MRI','BRAIN',       'MRI Brain without contrast',       'Dr. Lisa Morgan', 4,'in_progress','stat',     256,6,CURRENT_DATE,          'ACC-002','Severe headache, vision changes'),
  ('2.25.001001003',3,2,'XR', 'CHEST',       'X-Ray Chest PA & Lateral',         'Dr. Robert Kim',NULL,'pending',   'routine',    2,1,CURRENT_DATE,          'ACC-003','Annual checkup'),
  ('2.25.001001004',4,2,'US', 'ABDOMEN',     'Ultrasound Abdomen',               'Dr. Robert Kim',  2,'completed', 'routine',   45,3,CURRENT_DATE - 1,      'ACC-004','Right upper quadrant pain'),
  ('2.25.001001005',5,3,'MG', 'CHEST',       'Mammography Bilateral',            'Dr. Morgan',    NULL,'pending',   'routine',    8,2,CURRENT_DATE,          'ACC-005','Annual mammogram screening'),
  ('2.25.001001006',6,3,'PT', 'WHOLE BODY',  'PET Scan whole body',              'Dr. Morgan',      4,'in_progress','urgent',   180,1,CURRENT_DATE,          'ACC-006','Known lymphoma, staging'),
  ('2.25.001001007',7,1,'CT', 'HEAD',        'CT Head non-contrast',             'Dr. Lisa Morgan', 2,'completed', 'emergency',  98,2,CURRENT_DATE - 2,      'ACC-007','Acute onset confusion, fall'),
  ('2.25.001001008',8,2,'MRI','SPINE',       'MRI Lumbar Spine',                 'Dr. Robert Kim',  4,'in_progress','urgent',   210,5,CURRENT_DATE - 1,      'ACC-008','Lower back pain radiating to left leg'),
  ('2.25.001001009',1,1,'XR', 'HAND',        'X-Ray Right Hand',                 'Dr. Lisa Morgan',NULL,'pending',   'routine',    3,1,CURRENT_DATE - 2,      'ACC-009','Trauma, suspected fracture'),
  ('2.25.001001010',3,2,'CT', 'ABDOMEN',     'CT Abdomen Pelvis with contrast',  'Dr. Robert Kim',  2,'in_progress','urgent',   420,5,CURRENT_DATE - 1,      'ACC-010','Acute abdominal pain, elevated WBC')
ON CONFLICT DO NOTHING;

INSERT INTO reports (study_id, radiologist_id, status, findings, impression, recommendation, critical_findings, signed_at, version)
VALUES
  (4, 2, 'final',
   'The liver demonstrates homogeneous echogenicity without focal lesions. The gallbladder is distended with one echogenic focus with posterior shadowing consistent with a calculus measuring approximately 1.2 cm. No pericholecystic fluid or wall thickening. Common bile duct measures 3mm. The spleen, pancreas, and both kidneys appear normal.',
   'Cholelithiasis with a single calculus. No evidence of acute cholecystitis.',
   'Surgical consultation for cholecystectomy. Follow low-fat diet until definitive treatment.',
   false, NOW() - INTERVAL '2 hours', 1),
  (7, 2, 'final',
   'Non-contrast CT of the head demonstrates no acute intracranial hemorrhage. Ventricles and sulci are appropriate for age. No midline shift. Posterior fossa structures appear normal.',
   'No acute intracranial abnormality. Age-appropriate cerebral atrophy.',
   'Clinical correlation recommended. If symptoms persist, consider MRI with contrast.',
   false, NOW() - INTERVAL '1 day', 1)
ON CONFLICT DO NOTHING;

INSERT INTO audit_logs (user_id, action, resource_type, resource_id, details, ip_address)
VALUES
  (2,'login', 'user',   2, 'User logged in successfully',              '192.168.1.100'),
  (2,'view',  'study',  1, 'Viewed CT Chest study',                    '192.168.1.100'),
  (2,'sign',  'report', 1, 'Signed report for study ACC-004',          '192.168.1.100'),
  (3,'login', 'user',   3, 'Technician logged in',                     '192.168.1.105'),
  (3,'create','study',  9, 'Registered new X-Ray study',               '192.168.1.105'),
  (1,'login', 'user',   1, 'Admin logged in',                          '10.0.0.1'),
  (1,'create','user',   7, 'Created hospital admin account',           '10.0.0.1'),
  (4,'view',  'study',  6, 'Viewed PET Scan study',                    '192.168.1.110')
ON CONFLICT DO NOTHING;
