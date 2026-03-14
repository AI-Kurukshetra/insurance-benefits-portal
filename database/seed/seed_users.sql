-- seed demo user
INSERT INTO users (id, email, name, role)
SELECT gen_random_uuid(), 'bacancyuser@bacancy.com', 'Demo User', 'user'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'bacancyuser@bacancy.com');
