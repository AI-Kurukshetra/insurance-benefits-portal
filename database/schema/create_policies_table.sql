-- policies table
CREATE TABLE IF NOT EXISTS policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  coverage text,
  premium_price numeric,
  duration text,
  document_url text,
  created_at timestamp with time zone DEFAULT now()
);
