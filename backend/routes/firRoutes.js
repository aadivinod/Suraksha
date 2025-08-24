const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.post('/', (req, res) => {
console.log("FIR request received:", req.body);
  const {
    type_id,
    complainant_name,
    contact,
    email_id,
    incident_date,
    incident_time,
    incident_place,
    incident_description,
    additional_data
  } = req.body;

  if (!type_id || !complainant_name || !contact || !incident_date || !incident_time || !incident_place || !incident_description) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const sql = `
    INSERT INTO FIR 
    (type_id, complainant_name, contact, email_id, incident_date, incident_time, incident_place, incident_description, additional_data)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  const values = [
    type_id,
    complainant_name,
    contact,
    email_id || null,
    incident_date,
    incident_time,
    incident_place,
    incident_description,
    JSON.stringify(additional_data || {})
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("Error inserting FIR:", err);
      return res.status(500).json({ message: "FIR registration failed" });
    }
    res.status(201).json({ message: "FIR registered successfully", firId: result.insertId });
  });
});

module.exports = router;
