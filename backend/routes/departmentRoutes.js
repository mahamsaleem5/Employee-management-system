const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');

// GET /api/departments - Get all departments with employee counts
router.get('/', async (req, res) => {
  try {
    const departments = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Design', 'Legal', 'Other'];
    
    const counts = await Employee.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 }, avgSalary: { $avg: '$salary' } } }
    ]);

    const countMap = {};
    counts.forEach(c => { countMap[c._id] = { count: c.count, avgSalary: c.avgSalary }; });

    const result = departments.map(dept => ({
      name: dept,
      count: countMap[dept]?.count || 0,
      avgSalary: countMap[dept]?.avgSalary || 0
    }));

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
