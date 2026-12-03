
const {
  createCheckServiceService,

  createCheckServiceQualificationService,
  listCheckServiceQualificationsService,
  getCheckServiceQualificationByIdService,

  createQueryServiceQualificationService,
  listQueryServiceQualificationsService,
  getQueryServiceQualificationByIdService,
} = require("../services/createCheckServiceService");

// SLT A107 - Existing business API
const createCheckService = async (req, res) => {
  try {
    const requiredFields = [
      "rtom",
      "eqtype",
      "longitude",
      "latitude",
    ];

    const data = {};

    for (const field of requiredFields) {
      if (
        typeof req.query[field] !== "string" ||
        !req.query[field].trim()
      ) {
        return res.status(400).json({
          code: "400",
          reason: `${field} is required`,
        });
      }

      data[field] = req.query[field].trim();
    }

    const result =
      await createCheckServiceService(data);

    return res.status(200).json({
      isSuccess: true,
      errorMessege: null,
      exceptionDetail: null,
      dataBundle: result,
      errorShow: null,
      errorCode: null,
    });
  } catch (error) {
    return res.status(500).json({
      isSuccess: false,
      errorMessege: "Unable to check service",
      exceptionDetail: null,
      dataBundle: null,
      errorShow: null,
      errorCode: "500",
    });
  }
};

// Format standard TMF645 responses
const formatQualification = (qualification) => {
  const fields = [
    "id",
    "href",
    "@type",
    "@baseType",
    "@schemaLocation",

    "description",
    "externalId",
    "state",

    "serviceQualificationDate",
    "checkServiceQualificationDate",
    "queryServiceQualificationDate",
    "estimatedResponseDate",
    "expectedQualificationDate",
    "effectiveQualificationDate",
    "expirationDate",

    "instantSyncQualification",
    "serviceQualificationItem",
    "qualificationResult",
    "provideAlternative",
    "provideUnavailabilityReason",
    "provideOnlyAvailable",
    "searchCriteria",
    "relatedParty",
  ];

  const response = {};

  for (const field of fields) {
    if (qualification[field] !== undefined) {
      response[field] = qualification[field];
    }
  }

  // Normalize legacy QueryServiceQualification responses
  if (
    qualification.recordType === "queryServiceQualification" ||
    qualification["@type"] === "QueryServiceQualification"
  ) {
    if (!Array.isArray(response.serviceQualificationItem)) {
      response.serviceQualificationItem = [];
    }

    // Legacy records may not contain searchCriteria
    if (response.searchCriteria === undefined) {
      response.searchCriteria = {};
    }
  }

  return response;
};

// TMF645 field selection
const selectFields = (qualification, fields) => {
  if (fields === undefined) {
    return qualification;
  }

  if (
    typeof fields !== "string" ||
    !fields.trim()
  ) {
    const error = new Error(
      "Invalid fields parameter"
    );

    error.statusCode = 400;
    throw error;
  }

  const requestedFields = fields
    .split(",")
    .map((field) => field.trim())
    .filter(Boolean);

  const selected = {
    id: qualification.id,
    href: qualification.href,
  };

  for (const field of requestedFields) {
    if (
      Object.prototype.hasOwnProperty.call(
        qualification,
        field
      )
    ) {
      selected[field] = qualification[field];
    }
  }

  return selected;
};

// Common TMF645 error response
const handleError = (res, error) => {
  const status =
    error.statusCode ||
    (
      ["ValidationError", "CastError"].includes(
        error.name
      )
        ? 400
        : 500
    );

  const reasons = {
    400: "Bad Request",
    404: "Not Found",
    500: "Internal Server Error",
  };

  return res.status(status).json({
    code: String(status),
    reason: reasons[status] || "Request Failed",
    message:
      status === 500
        ? "Unable to process service qualification"
        : error.message,
  });
};

// POST - CheckServiceQualification
const createCheckServiceQualification =
  async (req, res) => {
    try {
      const qualification =
        await createCheckServiceQualificationService(
          req.body
        );

      return res.status(201).json(
        formatQualification(qualification)
      );
    } catch (error) {
      return handleError(res, error);
    }
  };

// GET - CheckServiceQualification list
const listCheckServiceQualifications =
  async (req, res) => {
    try {
      const qualifications =
        await listCheckServiceQualificationsService(
          req.query
        );

      const response = qualifications.map(
        (qualification) =>
          selectFields(
            formatQualification(qualification),
            req.query.fields
          )
      );

      return res.status(200).json(response);
    } catch (error) {
      return handleError(res, error);
    }
  };

// GET - CheckServiceQualification by ID
const getCheckServiceQualificationById =
  async (req, res) => {
    try {
      const qualification =
        await getCheckServiceQualificationByIdService(
          req.params.id
        );

      return res.status(200).json(
        selectFields(
          formatQualification(qualification),
          req.query.fields
        )
      );
    } catch (error) {
      return handleError(res, error);
    }
  };

// POST - QueryServiceQualification
const createQueryServiceQualification =
  async (req, res) => {
    try {
      const qualification =
        await createQueryServiceQualificationService(
          req.body
        );

      return res.status(201).json(
        formatQualification(qualification)
      );
    } catch (error) {
      return handleError(res, error);
    }
  };

// GET - QueryServiceQualification list
const listQueryServiceQualifications =
  async (req, res) => {
    try {
      const qualifications =
        await listQueryServiceQualificationsService(
          req.query
        );

      const response = qualifications.map(
        (qualification) =>
          selectFields(
            formatQualification(qualification),
            req.query.fields
          )
      );

      return res.status(200).json(response);
    } catch (error) {
      return handleError(res, error);
    }
  };

// GET - QueryServiceQualification by ID
const getQueryServiceQualificationById =
  async (req, res) => {
    try {
      const qualification =
        await getQueryServiceQualificationByIdService(
          req.params.id
        );

      return res.status(200).json(
        selectFields(
          formatQualification(qualification),
          req.query.fields
        )
      );
    } catch (error) {
      return handleError(res, error);
    }
  };

module.exports = {
  createCheckService,

  createCheckServiceQualification,
  listCheckServiceQualifications,
  getCheckServiceQualificationById,

  createQueryServiceQualification,
  listQueryServiceQualifications,
  getQueryServiceQualificationById,
};