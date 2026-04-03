const express = require("express");
const router = express.Router();

const Record = require("../models/Record");
const authorize = require("../middleware/auth");

// ================= CREATE RECORD =================
router.post("/", authorize(["admin"]), async (req, res) => {
  try {
    const record = new Record(req.body);
    await record.save();
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: "Error creating record" });
  }
});

// ================= GET RECORDS (WITH FILTERING) =================
router.get("/", authorize(["admin", "analyst"]), async (req, res) => {
  try {
    const { type, category, startDate, endDate, search, page = 1, limit = 5 } = req.query;

    let filter = {};

    // filter by type
    if (type) {
      filter.type = type;
    }

    // filter by category
    if (category) {
      filter.category = category;
    }

    // filter by date range
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    // search (category or note)
    if (search) {
      filter.$or = [
        { category: { $regex: search, $options: "i" } },
        { note: { $regex: search, $options: "i" } }
      ];
    }

    // pagination
    const skip = (page - 1) * limit;

    const records = await Record.find(filter)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Record.countDocuments(filter);

    res.json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      data: records
    });

  } catch (error) {
    res.status(500).json({ message: "Error fetching records" });
  }
});

// ================= DELETE RECORD =================
router.delete("/:id", authorize(["admin"]), async (req, res) => {
  try {
    await Record.findByIdAndDelete(req.params.id);
    res.json({ message: "Record deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting record" });
  }
});

// ================= SUMMARY =================
router.get("/summary", authorize(["admin", "analyst"]), async (req, res) => {
  try {
    const records = await Record.find();

    let income = 0;
    let expense = 0;

    records.forEach(r => {
      if (r.type === "income") income += r.amount;
      else expense += r.amount;
    });

    res.json({
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense
    });

  } catch (error) {
    res.status(500).json({ message: "Error generating summary" });
  }
});

module.exports = router;