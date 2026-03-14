-- seed demo policies
INSERT INTO policies (id, name, description, coverage, premium_price, duration, document_url)
SELECT gen_random_uuid(), 'Basic Health Coverage', 'Affordable basic health plan', 'Primary care + ER', 29.99, 'monthly', ''
WHERE NOT EXISTS (SELECT 1 FROM policies WHERE name = 'Basic Health Coverage');

INSERT INTO policies (id, name, description, coverage, premium_price, duration, document_url)
SELECT gen_random_uuid(), 'Family Protection Plan', 'Coverage for family members', 'Family-wide coverage', 79.99, 'monthly', ''
WHERE NOT EXISTS (SELECT 1 FROM policies WHERE name = 'Family Protection Plan');

INSERT INTO policies (id, name, description, coverage, premium_price, duration, document_url)
SELECT gen_random_uuid(), 'Premium Medical Plan', 'Comprehensive premium coverage', 'Specialists + Surgery', 199.99, 'monthly', ''
WHERE NOT EXISTS (SELECT 1 FROM policies WHERE name = 'Premium Medical Plan');

INSERT INTO policies (id, name, description, coverage, premium_price, duration, document_url)
SELECT gen_random_uuid(), 'Dental Care Plan', 'Dental coverage plan', 'Preventive + Major work', 9.99, 'monthly', ''
WHERE NOT EXISTS (SELECT 1 FROM policies WHERE name = 'Dental Care Plan');

INSERT INTO policies (id, name, description, coverage, premium_price, duration, document_url)
SELECT gen_random_uuid(), 'Corporate Insurance Plan', 'Group plan for businesses', 'Group medical + benefits', 499.99, 'monthly', ''
WHERE NOT EXISTS (SELECT 1 FROM policies WHERE name = 'Corporate Insurance Plan');
