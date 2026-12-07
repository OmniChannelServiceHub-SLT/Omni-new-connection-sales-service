const {
  listProductOfferingConService,
  createQuoteService,
  listQuotesService,
  getQuoteByIdService,
  updateQuoteService,
  deleteQuoteService,
} = require("../services/listProductOfferingConService");

// SLT A140 - listProductOfferingCon
const listProductOfferingCon = async (req, res) => {
  try {
    const result = await listProductOfferingConService();

    return res.status(200).json({
      isSuccess: true,
      errorMessege: null,
      exceptionDetail: null,
      dataBundle: {
        Results: result,
      },
      errorShow: null,
      errorCode: null,
    });
  } catch (error) {
    return res.status(500).json({
      isSuccess: false,
      errorMessege: "Internal Server Error",
      exceptionDetail: null,
      dataBundle: null,
      errorShow: null,
      errorCode: "500",
    });
  }
};

// Format Standard TMF648 Quote Response
const formatQuote = (quote) => {
  const fields = [
    "id",
    "href",
    "@type",
    "@baseType",
    "@schemaLocation",

    "category",
    "description",
    "externalId",
    "version",
    "state",

    "instantSyncQuote",

    "quoteDate",
    "effectiveQuoteCompletionDate",
    "expectedFulfillmentStartDate",
    "expectedQuoteCompletionDate",
    "requestedQuoteCompletionDate",

    "validFor",
    "quoteItem",
    "quoteTotalPrice",
    "quoteAuthorization",
    "relatedParty",
    "agreement",
    "billingAccount",
    "contactMedium",
    "note",
    "productOfferingQualification",
  ];

  const response = {};

  for (const field of fields) {
    if (quote[field] !== undefined) {
      response[field] = quote[field];
    }
  }

  return response;
};

// TMF648 - Fields Selection
const selectFields = (quote, fields) => {
  if (fields === undefined) {
    return quote;
  }

  if (
    typeof fields !== "string" ||
    fields.trim() === ""
  ) {
    const error = new Error("Invalid fields parameter");
    error.statusCode = 400;
    throw error;
  }

  const requestedFields = fields
    .split(",")
    .map((field) => field.trim())
    .filter(Boolean);

  const selectedFields = new Set([
    "id",
    "href",
    ...requestedFields,
  ]);

  const response = {};

  for (const field of selectedFields) {
    if (
      Object.prototype.hasOwnProperty.call(
        quote,
        field
      )
    ) {
      response[field] = quote[field];
    }
  }

  return response;
};

// ==========================================
// TMF648 - Error Handler
// ==========================================

const handleError = (res, error) => {
  const status =
    error.statusCode ||
    (
      error.name === "ValidationError" ||
      error.name === "CastError"
        ? 400
        : 500
    );

  let reason = "Internal Server Error";

  if (status === 400) {
    reason = "Bad Request";
  } else if (status === 404) {
    reason = "Not Found";
  }

  return res.status(status).json({
    code: String(status),
    reason,
    message:
      status === 500
        ? "Internal Server Error"
        : error.message,
  });
};

// TMF648 - POST Quote
const createQuote = async (req, res) => {
  try {
    const quote = await createQuoteService(req.body);

    return res.status(201).json(
      formatQuote(quote)
    );
  } catch (error) {
    return handleError(res, error);
  }
};

// TMF648 - GET Quote List
const listQuotes = async (req, res) => {
  try {
    // Validate fields even when the list is empty
    selectFields({}, req.query.fields);

    const quotes = await listQuotesService(
      req.query
    );

    const response = quotes.map((quote) =>
      selectFields(
        formatQuote(quote),
        req.query.fields
      )
    );

    return res.status(200).json(response);
  } catch (error) {
    return handleError(res, error);
  }
};

// TMF648 - GET Quote by ID
const getQuoteById = async (req, res) => {
  try {
    const quote = await getQuoteByIdService(
      req.params.id
    );

    const response = selectFields(
      formatQuote(quote),
      req.query.fields
    );

    return res.status(200).json(response);
  } catch (error) {
    return handleError(res, error);
  }
};

// TMF648 - PATCH Quote
const updateQuote = async (req, res) => {
  try {
    const quote = await updateQuoteService(
      req.params.id,
      req.body
    );

    return res.status(200).json(
      formatQuote(quote)
    );
  } catch (error) {
    return handleError(res, error);
  }
};

// TMF648 - DELETE Quote
const deleteQuote = async (req, res) => {
  try {
    await deleteQuoteService(req.params.id);

    return res.status(204).send();
  } catch (error) {
    return handleError(res, error);
  }
};

// Exports
module.exports = {
  listProductOfferingCon,
  createQuote,
  listQuotes,
  getQuoteById,
  updateQuote,
  deleteQuote,
};