
const express = require("express");

const {
  createSalesLead,
  listSalesLeads,
  getSalesLeadById,
} = require("../controllers/createSalesLeadController");

const router = express.Router();

// POST - Create Sales Lead
router.post("/salesLead", createSalesLead);

// GET - List Sales Leads
router.get("/salesLead", listSalesLeads);

// GET - Retrieve Sales Lead by ID
router.get("/salesLead/:id", getSalesLeadById);

module.exports = router;
