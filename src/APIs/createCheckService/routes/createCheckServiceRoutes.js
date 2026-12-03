
const express = require("express");

const {
  createCheckService,

  createCheckServiceQualification,
  listCheckServiceQualifications,
  getCheckServiceQualificationById,

  createQueryServiceQualification,
  listQueryServiceQualifications,
  getQueryServiceQualificationById,
} = require("../controllers/createCheckServiceController");

const router = express.Router();

// SLT A107 - Existing business API
router.get(
  "/checkService",
  createCheckService
);

// TMF645 - CheckServiceQualification
router.post(
  "/checkServiceQualification",
  createCheckServiceQualification
);

router.get(
  "/checkServiceQualification",
  listCheckServiceQualifications
);

router.get(
  "/checkServiceQualification/:id",
  getCheckServiceQualificationById
);

// TMF645 - QueryServiceQualification
router.post(
  "/queryServiceQualification",
  createQueryServiceQualification
);

router.get(
  "/queryServiceQualification",
  listQueryServiceQualifications
);

router.get(
  "/queryServiceQualification/:id",
  getQueryServiceQualificationById
);

module.exports = router;