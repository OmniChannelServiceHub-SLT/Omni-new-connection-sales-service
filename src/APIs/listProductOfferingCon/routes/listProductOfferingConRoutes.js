const express = require("express");

const {
  listProductOfferingCon,
  createQuote,
  listQuotes,
  getQuoteById,
  updateQuote,
  deleteQuote,
} = require("../controllers/listProductOfferingConController");

const router = express.Router();

// SLT A140 - Existing Business API

router.get("/productOfferingCon", listProductOfferingCon);

// TMF648 - Standard Quote Management APIs
// Create Quote
router.post("/quote", createQuote);

// Retrieve Quote List
router.get("/quote", listQuotes);

// Retrieve Quote by ID
router.get("/quote/:id", getQuoteById);

// Update Quote
router.patch("/quote/:id", updateQuote);

// Delete Quote
router.delete("/quote/:id", deleteQuote);

module.exports = router;