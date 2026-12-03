
const ServiceQualification = require(
  "../../../models/TMF645_ServiceQualification"
);
const { randomUUID } = require("crypto");

const BASE_PATH =
  "/tmf-api/serviceQualificationManagement/v4";

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// SLT A107 - Existing business API
const createCheckServiceService = async ({
  rtom,
  eqtype,
  longitude,
  latitude,
}) => {
  // Existing SLT sample response - development mock
  const result = {
    dpexist: "Y",
    dplist: [
      {
        rtom: "R-WT",
        location: "WT-KWR-00016",
        eQ_NAME: "WT-KWR-0574-024",
        type: "FDP",
        locN_X: "7.000790654490399",
        locN_Y: "79.88358400762081",
        distance: "55.206",
        occupide: "8",
        free: "0",
        eQ_INDEX: "001",
        lea: "WT",
        status: "INSERVICE",
      },
      {
        rtom: "R-WT",
        location: "WT-MTG-00117",
        eQ_NAME: "WT-MTG-0571-001",
        type: "FDP",
        locN_X: "7.001943390743097",
        locN_Y: "79.88287657499313",
        distance: "99.349",
        occupide: "2",
        free: "6",
        eQ_INDEX: "001",
        lea: "WT",
        status: "INSERVICE",
      },
      {
        rtom: "R-WT",
        location: "WT-MTG-00120",
        eQ_NAME: "WT-MTG-0571-008",
        type: "FDP",
        locN_X: "6.99980463678109",
        locN_Y: "79.88271296024323",
        distance: "183.801",
        occupide: "7",
        free: "1",
        eQ_INDEX: "001",
        lea: "WT",
        status: "INSERVICE",
      },
    ],
  };

  await ServiceQualification.create({
    recordType: "checkService",
    rtom,
    eqtype,
    longitude,
    latitude,
    dpexist: result.dpexist,
    dplist: result.dplist,
  });

  return result;
};

// Common writable TMF645 attributes
const writableFields = [
  "description",
  "externalId",
  "expectedQualificationDate",
  "expirationDate",
  "instantSyncQualification",
  "provideAlternative",
  "provideUnavailabilityReason",
  "provideOnlyAvailable",
  "relatedParty",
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

const isObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value);

// TMF645 - POST CheckServiceQualification
const createCheckServiceQualificationService =
  async (data) => {
    if (
      !isObject(data) ||
      !Array.isArray(data.serviceQualificationItem) ||
      data.serviceQualificationItem.length === 0 ||
      !data.serviceQualificationItem.every(isObject)
    ) {
      throw createError(
        "serviceQualificationItem must be a non-empty array of objects"
      );
    }

    const id = randomUUID();
    const now = new Date();

    return await ServiceQualification.create({
      ...getWritableAttributes(data),

      recordType: "checkServiceQualification",
      id,
      href: `${BASE_PATH}/checkServiceQualification/${id}`,

      "@type": "CheckServiceQualification",

      state: "accepted",
      checkServiceQualificationDate: now,

      serviceQualificationItem:
        data.serviceQualificationItem,
    });
  };

// TMF645 - POST QueryServiceQualification
const createQueryServiceQualificationService =
  async (data) => {
    if (
      !isObject(data) ||
      !isObject(data.searchCriteria)
    ) {
      throw createError(
        "searchCriteria must be an object"
      );
    }

    const id = randomUUID();
    const now = new Date();

    return await ServiceQualification.create({
      ...getWritableAttributes(data),

      recordType: "queryServiceQualification",
      id,
      href: `${BASE_PATH}/queryServiceQualification/${id}`,

      "@type": "QueryServiceQualification",

      state: "accepted",
      queryServiceQualificationDate: now,

      searchCriteria: data.searchCriteria,

      serviceQualificationItem: [],
    });
  };

// Common filtering for TMF645 GET operations
const stringFilters = [
  "id",
  "href",
  "description",
  "externalId",
  "state",
  "qualificationResult",
  "@type",
  "@baseType",
  "@schemaLocation",
];

const dateFilters = [
  "serviceQualificationDate",
  "checkServiceQualificationDate",
  "queryServiceQualificationDate",
  "estimatedResponseDate",
  "expectedQualificationDate",
  "effectiveQualificationDate",
  "expirationDate",
];

const booleanFilters = [
  "instantSyncQualification",
  "provideAlternative",
  "provideUnavailabilityReason",
  "provideOnlyAvailable",
];

const buildFilter = (recordType, query) => {
  // Never mix SLT business records with CTK records
  const filter = { recordType };

  for (const field of stringFilters) {
    if (query[field] !== undefined) {
      if (typeof query[field] !== "string") {
        throw createError(`Invalid ${field} filter`);
      }

      filter[field] = query[field];
    }
  }

  for (const field of dateFilters) {
    if (query[field] !== undefined) {
      if (typeof query[field] !== "string") {
        throw createError(`Invalid ${field} filter`);
      }

      const date = new Date(query[field]);

      if (Number.isNaN(date.getTime())) {
        throw createError(`Invalid ${field} date`);
      }

      filter[field] = date;
    }
  }

  for (const field of booleanFilters) {
    if (query[field] !== undefined) {
      if (!["true", "false"].includes(query[field])) {
        throw createError(`Invalid ${field} filter`);
      }

      filter[field] = query[field] === "true";
    }
  }

  return filter;
};

// Common list operation
const listQualifications = async (
  recordType,
  query = {}
) => {
  const filter = buildFilter(recordType, query);

  let dbQuery = ServiceQualification.find(filter)
    .sort({ createdAt: -1, id: 1 });

  // Pagination
  for (const field of ["offset", "limit"]) {
    if (query[field] !== undefined) {
      const value = Number(query[field]);

      if (
        typeof query[field] !== "string" ||
        !/^\d+$/.test(query[field]) ||
        !Number.isSafeInteger(value) ||
        (field === "limit" && value === 0)
      ) {
        throw createError(`Invalid ${field}`);
      }

      dbQuery =
        field === "offset"
          ? dbQuery.skip(value)
          : dbQuery.limit(value);
    }
  }

  return await dbQuery.lean();
};

// Common retrieve by ID operation
const getQualificationById = async (
  recordType,
  id
) => {
  const qualification =
    await ServiceQualification.findOne({
      recordType,
      id,
    }).lean();

  if (!qualification) {
    throw createError(
      "Service qualification not found",
      404
    );
  }

  return qualification;
};

// GET CheckServiceQualification list
const listCheckServiceQualificationsService =
  async (query) => {
    return await listQualifications(
      "checkServiceQualification",
      query
    );
  };

// GET CheckServiceQualification by ID
const getCheckServiceQualificationByIdService =
  async (id) => {
    return await getQualificationById(
      "checkServiceQualification",
      id
    );
  };

// GET QueryServiceQualification list
const listQueryServiceQualificationsService =
  async (query) => {
    return await listQualifications(
      "queryServiceQualification",
      query
    );
  };

// GET QueryServiceQualification by ID
const getQueryServiceQualificationByIdService =
  async (id) => {
    return await getQualificationById(
      "queryServiceQualification",
      id
    );
  };

module.exports = {
  createCheckServiceService,

  createCheckServiceQualificationService,
  listCheckServiceQualificationsService,
  getCheckServiceQualificationByIdService,

  createQueryServiceQualificationService,
  listQueryServiceQualificationsService,
  getQueryServiceQualificationByIdService,
};