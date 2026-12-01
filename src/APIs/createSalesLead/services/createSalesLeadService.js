
const SalesLead = require("../../../models/TMF699_SalesLead");
const { randomUUID } = require("crypto");

const createSalesLeadService = async (data) => {
  const isLegacyRequest = [
    "telephoneNo",
    "firstName",
    "lastName",
    "nic",
    "conatctTelNo",
  ].some((field) => data[field] !== undefined);

  // SLT A26 validation
  if (isLegacyRequest) {
    const requiredFields = [
      "telephoneNo",
      "firstName",
      "lastName",
      "nic",
    ];

    for (const field of requiredFields) {
      if (
        typeof data[field] !== "string" ||
        !data[field].trim()
      ) {
        const error = new Error(`${field} is required`);
        error.statusCode = 400;
        throw error;
      }
    }
  }

  // Support TMF and legacy requests
  const name =
    data.name ??
    (isLegacyRequest
      ? `${data.firstName} ${data.lastName}`
      : undefined);

  if (typeof name !== "string" || !name.trim()) {
    const error = new Error("name is required");
    error.statusCode = 400;
    throw error;
  }

  const id = randomUUID();
  const now = new Date();

  const salesLead = await SalesLead.create({
    id,
    href: `/tmf-api/sales/v4/salesLead/${id}`,
    name,
    description: data.description,
    "@type": data["@type"] || "SalesLead",

    // TMF699 mandatory attributes
    creationDate: now,
    status: "new",
    statusChangeDate: now,

    // SLT A26 attributes
    telephoneNo: data.telephoneNo,
    firstName: data.firstName,
    lastName: data.lastName,
    nic: data.nic,
    conatctTelNo: data.conatctTelNo,

    leadId: id,
  });

  return salesLead;
};

// GET - List sales leads with filtering
const listSalesLeadsService = async (query = {}) => {
  const filter = {};

  const allowedFilters = [
    "id",
    "href",
    "name",
    "description",
    "creationDate",
    "status",
    "statusChangeDate",
    "@type",
  ];

  for (const field of allowedFilters) {
    if (query[field] !== undefined) {
      if (typeof query[field] !== "string") {
        const error = new Error(`Invalid ${field} filter`);
        error.statusCode = 400;
        throw error;
      }

      if (
        field === "creationDate" ||
        field === "statusChangeDate"
      ) {
        const date = new Date(query[field]);

        if (Number.isNaN(date.getTime())) {
          const error = new Error(`Invalid ${field}`);
          error.statusCode = 400;
          throw error;
        }

        filter[field] = date;
      } else {
        filter[field] = query[field];
      }
    }
  }

  let dbQuery = SalesLead.find(filter)
    .sort({ createdAt: -1 });

  // Optional pagination
  for (const field of ["offset", "limit"]) {
    if (query[field] !== undefined) {
      const value = Number(query[field]);

      if (
        typeof query[field] !== "string" ||
        !/^\d+$/.test(query[field]) ||
        !Number.isSafeInteger(value) ||
        (field === "limit" && value === 0)
      ) {
        const error = new Error(`Invalid ${field}`);
        error.statusCode = 400;
        throw error;
      }

      dbQuery =
        field === "offset"
          ? dbQuery.skip(value)
          : dbQuery.limit(value);
    }
  }

  return await dbQuery.lean();
};

// GET - Retrieve a sales lead by ID
const getSalesLeadByIdService = async (id) => {
  const salesLead = await SalesLead.findOne({
    id,
  }).lean();

  if (!salesLead) {
    const error = new Error("Sales lead not found");
    error.statusCode = 404;
    throw error;
  }

  return salesLead;
};

module.exports = {
  createSalesLeadService,
  listSalesLeadsService,
  getSalesLeadByIdService,
};
