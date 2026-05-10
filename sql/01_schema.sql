DROP TABLE IF EXISTS sip_transactions CASCADE;
DROP TABLE IF EXISTS sips             CASCADE;
DROP TABLE IF EXISTS portfolios       CASCADE;
DROP TABLE IF EXISTS mutual_funds     CASCADE;
DROP TABLE IF EXISTS investors        CASCADE;

CREATE TABLE investors (
  investor_id   SERIAL PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(100) NOT NULL UNIQUE,
  phone         VARCHAR(15)  NOT NULL UNIQUE,
  pan_number    VARCHAR(10)  NOT NULL UNIQUE,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE portfolios (
  portfolio_id  SERIAL PRIMARY KEY,
  investor_id   INT NOT NULL REFERENCES investors(investor_id) ON DELETE CASCADE,
  name          VARCHAR(100) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE mutual_funds (
  fund_id       SERIAL PRIMARY KEY,
  fund_name     VARCHAR(150) NOT NULL,
  amc_name      VARCHAR(100) NOT NULL,
  category      VARCHAR(50)  NOT NULL,
  nav           NUMERIC(12, 4) NOT NULL,
  nav_date      DATE DEFAULT CURRENT_DATE,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sips (
  sip_id           SERIAL PRIMARY KEY,
  investor_id      INT NOT NULL REFERENCES investors(investor_id),
  portfolio_id     INT NOT NULL REFERENCES portfolios(portfolio_id),
  fund_id          INT NOT NULL REFERENCES mutual_funds(fund_id),
  amount           NUMERIC(12, 2) NOT NULL,
  execution_day    INT NOT NULL CHECK (execution_day BETWEEN 1 AND 28),
  status           VARCHAR(10) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','PAUSED','CANCELLED')),
  start_date       DATE NOT NULL,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sip_transactions (
  transaction_id   SERIAL PRIMARY KEY,
  sip_id           INT NOT NULL REFERENCES sips(sip_id),
  portfolio_id     INT NOT NULL REFERENCES portfolios(portfolio_id),
  fund_id          INT NOT NULL REFERENCES mutual_funds(fund_id),
  amount           NUMERIC(12, 2) NOT NULL,
  nav_at_purchase  NUMERIC(12, 4) NOT NULL,
  units_purchased  NUMERIC(14, 6) NOT NULL,
  transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status           VARCHAR(10) DEFAULT 'SUCCESS' CHECK (status IN ('SUCCESS','FAILED'))
);

CREATE INDEX idx_portfolios_investor  ON portfolios(investor_id);
CREATE INDEX idx_sips_investor        ON sips(investor_id);
CREATE INDEX idx_sips_portfolio       ON sips(portfolio_id);
CREATE INDEX idx_transactions_sip     ON sip_transactions(sip_id);
CREATE INDEX idx_transactions_port    ON sip_transactions(portfolio_id);

CREATE TABLE IF NOT EXISTS nav_audit_log (
  log_id       SERIAL PRIMARY KEY,
  fund_id      INT NOT NULL,
  old_nav      NUMERIC(12, 4),
  new_nav      NUMERIC(12, 4),
  changed_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE FUNCTION log_nav_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.nav IS DISTINCT FROM NEW.nav THEN
    INSERT INTO nav_audit_log(fund_id, old_nav, new_nav)
    VALUES (NEW.fund_id, OLD.nav, NEW.nav);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_nav_update
AFTER UPDATE ON mutual_funds
FOR EACH ROW
EXECUTE FUNCTION log_nav_change();
