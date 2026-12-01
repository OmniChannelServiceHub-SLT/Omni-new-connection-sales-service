
const {
  createSalesLeadService,
  listSalesLeadsService,
  getSalesLeadByIdService,
} = require("../services/createSalesLeadService");

// Format the API response inside the controller
const formatSalesLead = (salesLead) => {
  return {
    id: salesLead.id,
    href: salesLead.href,
    name: salesLead.name,
    description: salesLead.description,
    "@type": salesLead["@type"],

    creationDate: salesLead.creationDate,
    status: salesLead.status,
    statusChangeDate: salesLead.statusChangeDate,
  };
};

// Support TMF699 field selection
const selectFields = (salesLead, fields) => {
  if (fields === undefined) {
    return salesLead;
  }

  if (typeof fields !== "string" || !fields.trim()) {
    const error = new Error("Invalid fields parameter");
    error.statusCode = 400;
    throw error;
  }

  const requestedFields = fields
    .split(",")
    .map((field) => field.trim())
    .filter(Boolean);

  const selected = {
    id: salesLead.id,
    href: salesLead.href,
  };

  for (const field of requestedFields) {
    if (
      Object.prototype.hasOwnProperty.call(
        salesLead,
        field
      ) &&
      salesLead[field] !== undefined
    ) {
      selected[field] = salesLead[field];
    }
  }

  return selected;
};

// Common error response
const handleError = (res, error) => {
  const status =
    error.statusCode ||
    (error.name === "ValidationError" ? 400 : 500);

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
        ? "Unable to process sales lead request"
        : error.message,
  });
};

// POST - Create Sales Lead
const createSalesLead = async (req, res) => {
  try {
    const salesLead = await createSalesLeadService(
      req.body
    );

    const response = formatSalesLead(salesLead);

    // Preserve SLT A26 response attributes
    if (salesLead.telephoneNo) {
      response.telephoneNo = salesLead.telephoneNo;
      response.firstName = salesLead.firstName;
      response.lastName = salesLead.lastName;
      response.nic = salesLead.nic;
      response.conatctTelNo = salesLead.conatctTelNo;
      response.leadId = salesLead.leadId;
    }

    return res.status(201).json(response);
  } catch (error) {
    return handleError(res, error);
  }
};

// GET - List Sales Leads
const listSalesLeads = async (req, res) => {
  try {
    const salesLeads = await listSalesLeadsService(
      req.query
    );

    const response = salesLeads.map((salesLead) =>
      selectFields(
        formatSalesLead(salesLead),
        req.query.fields
      )
    );

    return res.status(200).json(response);
  } catch (error) {
    return handleError(res, error);
  }
};

// GET - Retrieve Sales Lead by ID
const getSalesLeadById = async (req, res) => {
  try {
    const salesLead = await getSalesLeadByIdService(
      req.params.id
    );

    const response = selectFields(
      formatSalesLead(salesLead),
      req.query.fields
    );

    return res.status(200).json(response);
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createSalesLead,
  listSalesLeads,
  getSalesLeadById,
};
