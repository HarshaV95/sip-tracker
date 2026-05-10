INSERT INTO investors (full_name, email, phone, pan_number) VALUES
('Arjun Sharma',   'arjun.sharma@email.com',  '9876543210', 'ABCPS1234A'),
('Priya Reddy',    'priya.reddy@email.com',   '9123456789', 'DEFPR5678B'),
('Mohammed Faisal','faisal.m@email.com',       '9988776655', 'GHIMF9012C');

INSERT INTO portfolios (investor_id, name) VALUES
(1, 'Retirement Fund'),
(1, 'Child Education'),
(2, 'Wealth Builder'),
(3, 'Long Term Growth');

INSERT INTO mutual_funds (fund_name, amc_name, category, nav, nav_date) VALUES
('SBI Bluechip Fund',         'SBI Mutual Fund',   'Equity',  85.4231, CURRENT_DATE),
('HDFC Mid-Cap Opportunities', 'HDFC Mutual Fund', 'Equity',  112.7654, CURRENT_DATE),
('Mirae Asset Emerging Bluechip', 'Mirae Asset',   'Equity',  98.3312, CURRENT_DATE),
('ICICI Pru Debt Fund',       'ICICI Prudential',  'Debt',    34.1200, CURRENT_DATE);

INSERT INTO sips (investor_id, portfolio_id, fund_id, amount, execution_day, start_date) VALUES
(1, 1, 1, 5000.00, 5,  '2024-01-05'),
(1, 2, 2, 3000.00, 10, '2024-02-10'),
(2, 3, 3, 7500.00, 15, '2024-01-15'),
(3, 4, 4, 2000.00, 1,  '2024-03-01');

INSERT INTO sip_transactions (sip_id, portfolio_id, fund_id, amount, nav_at_purchase, units_purchased, transaction_date) VALUES
(1, 1, 1, 5000.00, 82.1000, 60.901339, '2024-01-05'),
(1, 1, 1, 5000.00, 83.4500, 59.910132, '2024-02-05'),
(1, 1, 1, 5000.00, 85.4231, 58.530070, '2024-03-05'),
(2, 2, 2, 3000.00, 108.200, 27.726432, '2024-02-10'),
(2, 2, 2, 3000.00, 112.765, 26.604050, '2024-03-10'),
(3, 3, 3, 7500.00, 95.1100, 78.855957, '2024-01-15'),
(4, 4, 4, 2000.00, 33.9500, 58.909573, '2024-03-01');
