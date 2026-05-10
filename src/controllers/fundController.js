const pool = require('../db/pool');

const createFund = async (req, res) => {
  const { fund_name, amc_name, category, nav } = req.body;

  if (!fund_name || !amc_name || !category || nav === undefined) {
    return res.status(400).json({ error: 'fund_name, amc_name, category, and nav are required.' });
  }

  if (isNaN(nav) || nav <= 0) {
    return res.status(400).json({ error: 'nav must be a positive number.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO mutual_funds (fund_name, amc_name, category, nav, nav_date)
       VALUES ($1, $2, $3, $4, CURRENT_DATE)
       RETURNING *`,
      [fund_name, amc_name, category, nav]
    );
    res.status(201).json({ message: 'Fund created successfully.', fund: result.rows[0] });

  } catch (err) {
    console.error('createFund error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

const getAllFunds = async (req, res) => {
  const { category } = req.query;

  try {
    let query  = `SELECT * FROM mutual_funds`;
    let params = [];

    if (category) {
      query += ` WHERE category = $1`;
      params = [category];
    }

    query += ` ORDER BY amc_name, fund_name`;

    const result = await pool.query(query, params);
    res.json({ count: result.rows.length, funds: result.rows });

  } catch (err) {
    console.error('getAllFunds error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

const updateNav = async (req, res) => {
  const { fundId } = req.params;
  const { nav }    = req.body;

  if (nav === undefined || isNaN(nav) || nav <= 0) {
    return res.status(400).json({ error: 'A valid positive nav is required.' });
  }

  try {
    const result = await pool.query(
      `UPDATE mutual_funds
       SET nav = $1, nav_date = CURRENT_DATE
       WHERE fund_id = $2
       RETURNING *`,
      [nav, fundId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Fund not found.' });
    }

    res.json({ message: 'NAV updated successfully.', fund: result.rows[0] });

  } catch (err) {
    console.error('updateNav error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

module.exports = { createFund, getAllFunds, updateNav };
