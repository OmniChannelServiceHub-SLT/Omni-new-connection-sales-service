
const SalesLead = require("../../../models/TMF699_SalesLead");
const { randomUUID } = require("crypto");

const createSalesLeadAService = async ({ servicetype }) => {
  if (
    typeof servicetype !== "string" ||
    !servicetype.trim()
  ) {
    const error = new Error("servicetype is required");
    error.statusCode = 400;
    throw error;
  }

  const id = randomUUID();

  const salesLead = await SalesLead.create({
    id,
    href: `/tmf-api/sales/v4/salesLead/${id}`,
    name: `New Connection - ${servicetype}`,
    "@type": "SalesLead",
    servicetype,
    leadId: id,
  });

  return salesLead.leadId;
};

module.exports = {
  createSalesLeadAService,
};