const pool = require('../db/pool');

const createInvestor = async (req, res) => {
  const { full_name, email, phone, pan_number } = req.body;

  if (!full_name || !email || !phone || !pan_number) {
    return res.status(400).json({ error: 'full_name, email, phone, and pan_number are required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO investors (full_name, email, phone, pan_number)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [full_name, email, phone, pan_number.toUpperCase()]
    );
    res.status(201).json({ message: 'Investor created successfully.', investor: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An investor with this email, phone, or PAN already exists.' });
    }
    console.error('createInvestor error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

const getInvestor = async (req, res) => {
  const { investorId } = req.params;

  try {
    const investorResult = await pool.query(
      `SELECT * FROM investors WHERE investor_id = $1`,
      [investorId]
    );

    if (investorResult.rows.length === 0) {
      return res.status(404).json({ error: 'Investor not found.' });
    }

    const portfolioResult = await pool.query(
      `SELECT * FROM portfolios WHERE investor_id = $1`,
      [investorId]
    );

    res.json({
      investor: investorResult.rows[0],
      portfolios: portfolioResult.rows,
    });

  } catch (err) {
    console.error('getInvestor error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
};


const getInvestorHoldings = async (req, res) => {
  const { investorId } = req.params;

  try {
    const check = await pool.query(
      `SELECT investor_id FROM investors WHERE investor_id = $1`,
      [investorId]
    );
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Investor not found.' });
    }

    const result = await pool.query(
      `SELECT
         p.name                                          AS portfolio_name,
         mf.fund_name,
         mf.amc_name,
         mf.category,
         mf.nav                                         AS current_nav,
         SUM(t.units_purchased)                         AS total_units,
         SUM(t.amount)                                  AS total_invested,
         ROUND(SUM(t.units_purchased) * mf.nav, 2)     AS current_value,
         ROUND(SUM(t.units_purchased) * mf.nav - SUM(t.amount), 2) AS unrealized_gain_loss
       FROM sip_transactions t
       JOIN sips s              ON t.sip_id      = s.sip_id
       JOIN portfolios p        ON t.portfolio_id = p.portfolio_id
       JOIN mutual_funds mf     ON t.fund_id      = mf.fund_id
       WHERE s.investor_id = $1
         AND t.status = 'SUCCESS'
       GROUP BY p.name, mf.fund_id, mf.fund_name, mf.amc_name, mf.category, mf.nav
       ORDER BY p.name, mf.fund_name`,
      [investorId]
    );

    res.json({ investor_id: investorId, holdings: result.rows });

  } catch (err) {
    console.error('getInvestorHoldings error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

const getInvestorNetworth = async (req, res) => {
  const { investorId } = req.params;

  try {
    const check = await pool.query(
      `SELECT investor_id, full_name FROM investors WHERE investor_id = $1`,
      [investorId]
    );
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Investor not found.' });
    }

    const result = await pool.query(
      `SELECT
         ROUND(SUM(t.amount), 2)                              AS total_invested,
         ROUND(SUM(t.units_purchased * mf.nav), 2)           AS current_value,
         ROUND(SUM(t.units_purchased * mf.nav) - SUM(t.amount), 2) AS total_gain_loss,
         ROUND(
           ((SUM(t.units_purchased * mf.nav) - SUM(t.amount)) / NULLIF(SUM(t.amount), 0)) * 100,
           2
         )                                                    AS returns_percentage
       FROM sip_transactions t
       JOIN sips s          ON t.sip_id  = s.sip_id
       JOIN mutual_funds mf ON t.fund_id = mf.fund_id
       WHERE s.investor_id = $1
         AND t.status = 'SUCCESS'`,
      [investorId]
    );

    res.json({
      investor_id:   investorId,
      investor_name: check.rows[0].full_name,
      networth:      result.rows[0],
    });

  } catch (err) {
    console.error('getInvestorNetworth error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

module.exports = { createInvestor, getInvestor, getInvestorHoldings, getInvestorNetworth };
