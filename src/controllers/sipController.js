const pool = require('../db/pool');

const createSip = async (req, res) => {
  const { investor_id, portfolio_id, fund_id, amount, execution_day, start_date } = req.body;

  if (!investor_id || !portfolio_id || !fund_id || !amount || !execution_day || !start_date) {
    return res.status(400).json({ error: 'investor_id, portfolio_id, fund_id, amount, execution_day, and start_date are required.' });
  }

  try {
    const ownerCheck = await pool.query(
      `SELECT portfolio_id FROM portfolios WHERE portfolio_id = $1 AND investor_id = $2`,
      [portfolio_id, investor_id]
    );
    if (ownerCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Portfolio does not belong to this investor.' });
    }

    const fundCheck = await pool.query(
      `SELECT fund_id FROM mutual_funds WHERE fund_id = $1`,
      [fund_id]
    );
    if (fundCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Fund not found.' });
    }

    const result = await pool.query(
      `INSERT INTO sips (investor_id, portfolio_id, fund_id, amount, execution_day, start_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [investor_id, portfolio_id, fund_id, amount, execution_day, start_date]
    );

    res.status(201).json({ message: 'SIP registered successfully.', sip: result.rows[0] });

  } catch (err) {
    console.error('createSip error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

const getSip = async (req, res) => {
  const { sipId } = req.params;

  try {
    const result = await pool.query(
      `SELECT
         s.*,
         mf.fund_name,
         mf.amc_name,
         mf.nav AS current_nav,
         p.name AS portfolio_name,
         i.full_name AS investor_name
       FROM sips s
       JOIN mutual_funds mf ON s.fund_id      = mf.fund_id
       JOIN portfolios p    ON s.portfolio_id  = p.portfolio_id
       JOIN investors i     ON s.investor_id   = i.investor_id
       WHERE s.sip_id = $1`,
      [sipId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'SIP not found.' });
    }

    res.json({ sip: result.rows[0] });

  } catch (err) {
    console.error('getSip error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

const processSip = async (req, res) => {
  const { sipId } = req.params;
  const client = await pool.connect();

  try {
    const sipResult = await client.query(
      `SELECT s.*, mf.nav AS current_nav, mf.fund_name
       FROM sips s
       JOIN mutual_funds mf ON s.fund_id = mf.fund_id
       WHERE s.sip_id = $1`,
      [sipId]
    );

    if (sipResult.rows.length === 0) {
      return res.status(404).json({ error: 'SIP not found.' });
    }

    const sip = sipResult.rows[0];

    if (sip.status !== 'ACTIVE') {
      return res.status(400).json({ error: `SIP is ${sip.status}. Only ACTIVE SIPs can be processed.` });
    }

    await client.query('BEGIN');

    const nav            = parseFloat(sip.current_nav);
    const amount         = parseFloat(sip.amount);
    const unitsPurchased = amount / nav;

    const txResult = await client.query(
      `INSERT INTO sip_transactions
         (sip_id, portfolio_id, fund_id, amount, nav_at_purchase, units_purchased)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [sipId, sip.portfolio_id, sip.fund_id, amount, nav, unitsPurchased]
    );

    const simulateFailure = false;
    if (simulateFailure) {
      throw new Error('Simulated payment gateway failure');
    }

    await client.query('COMMIT');

    res.status(201).json({
      message:     'SIP installment processed successfully.',
      transaction: txResult.rows[0],
      summary: {
        fund_name:       sip.fund_name,
        amount_invested: amount,
        nav_at_purchase: nav,
        units_purchased: unitsPurchased.toFixed(6),
      },
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('processSip error (rolled back):', err.message);
    res.status(500).json({ error: 'SIP processing failed. Transaction rolled back.', detail: err.message });
  } finally {
    client.release();
  }
};

const getSipTransactions = async (req, res) => {
  const { sipId } = req.params;

  try {
    const sipCheck = await pool.query(
      `SELECT sip_id FROM sips WHERE sip_id = $1`,
      [sipId]
    );
    if (sipCheck.rows.length === 0) {
      return res.status(404).json({ error: 'SIP not found.' });
    }

    const result = await pool.query(
      `SELECT
         t.transaction_id,
         t.transaction_date,
         t.amount,
         t.nav_at_purchase,
         t.units_purchased,
         t.status,
         mf.fund_name,
         ROUND(t.units_purchased * mf.nav, 2) AS current_value
       FROM sip_transactions t
       JOIN mutual_funds mf ON t.fund_id = mf.fund_id
       WHERE t.sip_id = $1
       ORDER BY t.transaction_date DESC`,
      [sipId]
    );

    res.json({
      sip_id:            sipId,
      total_installments: result.rows.length,
      transactions:      result.rows,
    });

  } catch (err) {
    console.error('getSipTransactions error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

module.exports = { createSip, getSip, processSip, getSipTransactions };
