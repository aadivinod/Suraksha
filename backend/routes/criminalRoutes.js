const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all criminals
router.get('/', (req, res) => {
  const query = "SELECT * FROM criminals";
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

// Get a criminal by ID along with FIRs
router.get('/:id', (req, res) => {
  const criminalId = req.params.id;

  const criminalQuery = "SELECT * FROM criminals WHERE criminal_id = ?";
  db.query(criminalQuery, [criminalId], (err, criminalResults) => {
    if (err) return res.status(500).json({ error: "Database error" });

    if (criminalResults.length === 0) {
      return res.status(404).json({ error: "Criminal not found" });
    }

    const criminal = criminalResults[0];

    const firQuery = `
      SELECT f.fir_id, f.incident_date, f.incident_place, f.incident_description, t.type_name AS fir_type, f.status
      FROM criminal_firs cf
      JOIN fir f ON cf.fir_id = f.fir_id
      JOIN FIRType t ON f.type_id = t.type_id
      WHERE cf.criminal_id = ?;
    `;
    db.query(firQuery, [criminalId], (firErr, firResults) => {
      if (firErr) return res.status(500).json({ error: "Database error" });

      criminal.firs = firResults;
      res.json(criminal);
    });
  });
});

// Get only FIRs of a criminal
router.get('/:id/firs', (req, res) => {
  const criminalId = req.params.id;

  const firQuery = `
    SELECT f.fir_id, f.incident_date, f.incident_place, f.incident_description, t.type_name AS fir_type, f.status
    FROM criminal_firs cf
    JOIN fir f ON cf.fir_id = f.fir_id
    JOIN FIRType t ON f.type_id = t.type_id
    WHERE cf.criminal_id = ?
    ORDER BY f.incident_date DESC;
  `;
  db.query(firQuery, [criminalId], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

module.exports = router;
