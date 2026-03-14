-- user_policies table
CREATE TABLE IF NOT EXISTS user_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  policy_id uuid REFERENCES policies(id) ON DELETE CASCADE,
  status text DEFAULT 'active',
  subscribed_at timestamp with time zone DEFAULT now()
);

CREATE INDEX IF NOT EXISTS index_user_policies_user ON user_policies(user_id);
CREATE INDEX IF NOT EXISTS index_user_policies_policy ON user_policies(policy_id);
