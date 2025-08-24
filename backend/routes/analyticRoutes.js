const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET crime statistics by area in Mumbai
router.get('/crime-by-area', (req, res) => {
  const query = `
    SELECT f.incident_place AS area, COUNT(*) AS crime_count
    FROM fir f
    GROUP BY f.incident_place
    ORDER BY crime_count DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (!results || results.length === 0) {
      return res.json([]); 
    }

    
    const formattedResults = results.map((row) => ({
      area: row.area,
      crime_count: Number(row.crime_count),
    }));

    res.json(formattedResults); 
  });
});

// GET monthly crime trends
router.get('/crime-trends-monthly', (req, res) => {
  const query = `
    SELECT 
      MONTHNAME(f.incident_date) AS month,
      MONTH(f.incident_date) AS month_num,
      COUNT(*) AS crime_count
    FROM fir f
    WHERE f.incident_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
    GROUP BY MONTH(f.incident_date), MONTHNAME(f.incident_date)
    ORDER BY month_num ASC
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }

    const formattedResults = results.map((row) => ({
      month: row.month,
      crime_count: Number(row.crime_count),
    }));

    res.json(formattedResults);
  });
});

// GET crime types distribution
router.get('/crime-by-type', (req, res) => {
  const query = `SELECT t.type_name AS type, COUNT(*) AS count
FROM fir f
JOIN FIRType t ON f.type_id = t.type_id
GROUP BY t.type_name
ORDER BY count DESC
LIMIT 10;

  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }

    const formattedResults = results.map((row) => ({
      type: row.type,
      count: Number(row.count),
    }));

    res.json(formattedResults);
  });
});

// GET case status distribution
router.get('/case-status', (req, res) => {
  const query = `
    SELECT 
      f.status AS status,
      COUNT(*) AS count
    FROM fir f
    GROUP BY f.status
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: "Database error" });
    }

    const formattedResults = results.map((row) => ({
      status: row.status,
      count: Number(row.count),
    }));

    res.json(formattedResults);
  });
});

// GET overall statistics summary
router.get('/summary-stats', (req, res) => {
  const queries = {
    total: 'SELECT COUNT(*) AS total FROM fir',
    thisMonth: `SELECT COUNT(*) AS count FROM fir WHERE MONTH(incident_date) = MONTH(CURDATE()) AND YEAR(incident_date) = YEAR(CURDATE())`,
    resolved: `SELECT COUNT(*) AS count FROM fir WHERE status = 'Closed'`,
    pending: `SELECT COUNT(*) AS count FROM fir WHERE status = 'Pending'`
  };

  const executeQuery = (query) => {
    return new Promise((resolve, reject) => {
      db.query(query, (err, results) => {
        if (err) reject(err);
        else resolve(results[0]);
      });
    });
  };

  Promise.all([
    executeQuery(queries.total),
    executeQuery(queries.thisMonth),
    executeQuery(queries.resolved),
    executeQuery(queries.pending)
  ])
  .then(([total, thisMonth, resolved, pending]) => {
    res.json({
      total_cases: Number(total.total || total.count),
      this_month: Number(thisMonth.count),
      resolved_cases: Number(resolved.count),
      pending_cases: Number(pending.count)
    });
  })
  .catch(err => {
    console.error("Database error:", err);
    res.status(500).json({ error: "Database error" });
  });
});

module.exports = router;