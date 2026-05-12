-- Seed data for local development

-- Admin user (password: password)
-- bcrypt hash for 'password'
INSERT INTO admin_users (email, password_hash, name) VALUES
('admin@notary.local', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Admin User');

-- Profile
INSERT INTO profile (name, title, bio, phone, email, address, google_reviews_url) VALUES
(
    'Thomas Lam',
    'Commissioned Notary Public',
    'I''m a state-commissioned notary public with over a decade of experience handling loan signings, real estate documents, and general notarizations. My focus is on accuracy, discretion, and making the signing experience as smooth as possible for every client. I serve individuals, law firms, title companies, and lenders across the metro area. Available on weekends and evenings by appointment.',
    '(555) 123-4567',
    'thomas@lamnotary.com',
    'Metro Area — Mobile Service',
    'https://g.page/r/example-review-link'
);

-- Mock Google Reviews
INSERT INTO reviews (author_name, rating, review_text, review_date) VALUES
('Maria Chen', 5, 'Thomas was incredibly professional and made our refinancing signing painless. Showed up on time, walked us through every page, and was patient with our questions. Highly recommend.', '2026-04-25'),
('David Romero', 5, 'Needed an apostille and acknowledgment on short notice. Thomas responded same day and met me at a coffee shop near my office. Smooth, friendly, accurate work.', '2026-04-10'),
('Priya Patel', 5, 'Used Thomas for a loan signing package. Knowledge of the documents was clearly above average — caught a mistake the lender had missed. Worth every penny.', '2026-03-22'),
('Thomas Walker', 4, 'Reliable mobile notary. Came to my home for a power of attorney. Very polite and respected our time. Would book again.', '2026-03-05'),
('Sara Lindgren', 5, 'Quick, courteous, and explained the process clearly. The whole appointment took under 20 minutes. Excellent experience.', '2026-02-18'),
('Robert Kim', 5, 'I have used Thomas multiple times for various documents. Always reliable, always professional. My go-to notary for anything that needs a seal.', '2026-02-01');

-- Mock Customers
INSERT INTO customers (name, email, phone, address, notes) VALUES
('Michael Rodriguez', 'michael.r@email.com', '(555) 234-5678', '456 Oak Ave, Anytown, ST 12345', 'Repeat customer - loan signings'),
('Sarah Thompson', 'sarah.t@email.com', '(555) 345-6789', '789 Pine St, Anytown, ST 12345', 'Real estate agent referral'),
('David Lee', 'david.l@email.com', '(555) 456-7890', '321 Elm Dr, Anytown, ST 12345', 'Commercial client'),
('Emily Kim', 'emily.k@email.com', '(555) 567-8901', '654 Maple Ln, Anytown, ST 12345', NULL),
('Robert Martinez', 'robert.m@email.com', '(555) 678-9012', '987 Cedar Blvd, Anytown, ST 12345', 'Prefers morning appointments');

-- Mock Bookings (future dates)
INSERT INTO bookings (customer_name, customer_email, customer_phone, service_type, booking_date, booking_time, location, notes, status) VALUES
('Michael Rodriguez', 'michael.r@email.com', '(555) 234-5678', 'Loan Signing', '2026-05-12', '10:00', '456 Oak Ave, Anytown, ST 12345', 'Refinance documents', 'confirmed'),
('Sarah Thompson', 'sarah.t@email.com', '(555) 345-6789', 'Real Estate Closing', '2026-05-14', '14:00', '100 Commerce Dr, Suite 200', 'Buyer closing - first time homebuyer', 'confirmed'),
('David Lee', 'david.l@email.com', '(555) 456-7890', 'Power of Attorney', '2026-05-15', '09:00', '321 Elm Dr, Anytown, ST 12345', 'Durable POA for elderly parent', 'confirmed'),
('Emily Kim', 'emily.k@email.com', '(555) 567-8901', 'Affidavit', '2026-05-18', '11:30', 'Office - 123 Main Street, Suite 100', NULL, 'confirmed'),
('Robert Martinez', 'robert.m@email.com', '(555) 678-9012', 'Loan Signing', '2026-05-20', '08:00', '987 Cedar Blvd, Anytown, ST 12345', 'HELOC documents', 'confirmed'),
('Amanda Chen', 'amanda.c@email.com', '(555) 789-0123', 'General Notarization', '2026-05-22', '15:00', 'Office - 123 Main Street, Suite 100', 'Multiple documents', 'pending'),
('James Park', 'james.p@email.com', '(555) 890-1234', 'Real Estate Closing', '2026-05-25', '13:00', '200 Business Park Way', 'Commercial property sale', 'confirmed'),
('Lisa Wang', 'lisa.w@email.com', '(555) 901-2345', 'Loan Signing', '2026-05-28', '10:30', '555 Residential Ct, Anytown, ST 12345', 'New purchase loan', 'confirmed');
