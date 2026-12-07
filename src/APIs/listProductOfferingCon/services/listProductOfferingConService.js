const QuoteManagement = require(
  "../../../models/TMF648_QuoteManagement"
);

const { randomUUID } = require("crypto");

const BASE_PATH = "/tmf-api/quoteManagement/v4";

// Error helper
const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Object validation
const isObject = (value) => {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
};

// SLT A140 - listProductOfferingCon
const listProductOfferingConService = async () => {
  const offerings = await QuoteManagement.find({
    recordType: "productOfferingCon",
  })
    .select("BB_TYPE INITIAL_FEE DESCRIPTION -_id")
    .lean();

  return offerings;
};

// TMF648 - Writable Quote Attributes
const writableFields = [
  "category",
  "description",
  "externalId",
  "version",
  "instantSyncQuote",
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
  "@baseType",
  "@schemaLocation",
];

const getWritableAttributes = (data) => {
  const attributes = {};

  for (const field of writableFields) {
    if (data[field] !== undefined) {
      attributes[field] = data[field];
    }
  }

  return attributes;
};

// Quote item validation
const validateQuoteItems = (items) => {
  if (
    !Array.isArray(items) ||
    items.length === 0 ||
    !items.every(isObject)
  ) {
    throw createError(
      "quoteItem must be a non-empty array of objects"
    );
  }
};

// TMF648 - POST Quote
const createQuoteService = async (data) => {
  if (!isObject(data)) {
    throw createError("Invalid request body");
  }

  validateQuoteItems(data.quoteItem);

  const id = randomUUID();

  const quote = await QuoteManagement.create({
    ...getWritableAttributes(data),

    recordType: "quote",
    id,
    href: `${BASE_PATH}/quote/${id}`,
    "@type": "Quote",

    state: "acknowledged",
    quoteDate: new Date(),
  });

  return quote;
};

// TMF648 - Build Query Filters
const buildQuoteFilter = (query) => {
  const filter = {
    recordType: "quote",
  };

  const stringFields = [
    "id",
    "href",
    "category",
    "description",
    "externalId",
    "version",
    "state",
    "@type",
    "@baseType",
    "@schemaLocation",
  ];

  for (const field of stringFields) {
    if (typeof query[field] === "string") {
      filter[field] = query[field];
    }
  }

  const dateFields = [
    "quoteDate",
    "effectiveQuoteCompletionDate",
    "expectedFulfillmentStartDate",
    "expectedQuoteCompletionDate",
    "requestedQuoteCompletionDate",
  ];

  for (const field of dateFields) {
    if (query[field] !== undefined) {
      if (typeof query[field] !== "string") {
        throw createError(`Invalid ${field}`);
      }

      const date = new Date(query[field]);

      if (Number.isNaN(date.getTime())) {
        throw createError(`Invalid ${field}`);
      }

      filter[field] = date;
    }
  }

  if (query.instantSyncQuote !== undefined) {
    if (query.instantSyncQuote === "true") {
      filter.instantSyncQuote = true;
    } else if (query.instantSyncQuote === "false") {
      filter.instantSyncQuote = false;
    } else {
      throw createError("Invalid instantSyncQuote");
    }
  }

  return filter;
};

// TMF648 - GET Quote List
const listQuotesService = async (query = {}) => {
  const filter = buildQuoteFilter(query);

  const dbQuery = QuoteManagement.find(filter)
    .sort({
      createdAt: -1,
      id: 1,
    });

  if (query.offset !== undefined) {
    const offset = Number(query.offset);

    if (
      typeof query.offset !== "string" ||
      !/^\d+$/.test(query.offset) ||
      !Number.isSafeInteger(offset)
    ) {
      throw createError("Invalid offset");
    }

    dbQuery.skip(offset);
  }

  if (query.limit !== undefined) {
    const limit = Number(query.limit);

    if (
      typeof query.limit !== "string" ||
      !/^\d+$/.test(query.limit) ||
      !Number.isSafeInteger(limit) ||
      limit <= 0
    ) {
      throw createError("Invalid limit");
    }

    dbQuery.limit(limit);
  }

  return await dbQuery.lean();
};

// TMF648 - GET Quote by ID
const getQuoteByIdService = async (id) => {
  const quote = await QuoteManagement.findOne({
    recordType: "quote",
    id,
  }).lean();

  if (!quote) {
    throw createError("Quote not found", 404);
  }

  return quote;
};

// TMF648 - PATCH Quote
const updateQuoteService = async (id, data) => {
  if (!isObject(data)) {
    throw createError("Invalid request body");
  }

  if (data.quoteItem !== undefined) {
    validateQuoteItems(data.quoteItem);
  }

  const updates = getWritableAttributes(data);

  if (Object.keys(updates).length === 0) {
    throw createError(
      "No supported attributes provided for update"
    );
  }

  const quote = await QuoteManagement.findOneAndUpdate(
    {
      recordType: "quote",
      id,
    },
    {
      $set: updates,
    },
    {
      new: true,
      runValidators: true,
    }
  ).lean();

  if (!quote) {
    throw createError("Quote not found", 404);
  }

  return quote;
};

// TMF648 - DELETE Quote
const deleteQuoteService = async (id) => {
  const quote = await QuoteManagement.findOneAndDelete({
    recordType: "quote",
    id,
  });

  if (!quote) {
    throw createError("Quote not found", 404);
  }

  return true;
};

// Exports
module.exports = {
  listProductOfferingConService,
  createQuoteService,
  listQuotesService,
  getQuoteByIdService,
  updateQuoteService,
  deleteQuoteService,
};