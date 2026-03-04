// src/controllers/reportController.js
const fs = require('fs');
const path = require('path');

exports.listReports = (req, res) => {
    const dir = path.join(__dirname, '../../exports/reports');
    if (!fs.existsSync(dir)) return res.json([]);
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.csv') || f.endsWith('.xlsx'));
    const list = files.map(f => ({ name: f, url: `/exports/reports/${f}` }));
    res.json(list);
};

exports.downloadReport = (req, res) => {
    const { name } = req.params;
    const filePath = path.join(__dirname, '../../exports/reports', name);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Not found' });
    res.download(filePath);
};
