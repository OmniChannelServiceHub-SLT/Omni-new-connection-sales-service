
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

  const salesLead = await SalesLead.create({
    id,
    href: `/tmf-api/sales/v4/salesLead/${id}`,
    name,
    description: data.description,
    "@type": data["@type"] || "SalesLead",

    telephoneNo: data.telephoneNo,
    firstName: data.firstName,
    lastName: data.lastName,
    nic: data.nic,
    conatctTelNo: data.conatctTelNo,

    leadId: id,
  });

  return salesLead;
};

module.exports = {
  createSalesLeadService,
};
