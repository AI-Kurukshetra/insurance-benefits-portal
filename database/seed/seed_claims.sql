-- seed demo claims (minimal)
INSERT INTO claims (id, user_id, policy_id, amount, status, description)
SELECT gen_random_uuid(), u.id, p.id, 120.00, 'approved', 'Demo claim'
FROM users u, policies p
WHERE u.email = 'bacancyuser@bacancy.com'
LIMIT 1
AND NOT EXISTS (SELECT 1 FROM claims WHERE description = 'Demo claim');
