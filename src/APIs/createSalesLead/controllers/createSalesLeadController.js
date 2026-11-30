
const {
  createSalesLeadService,
} = require("../services/createSalesLeadService");

const createSalesLead = async (req, res) => {
  try {
    const salesLead = await createSalesLeadService(
      req.body
    );

    return res.status(201).json({
      id: salesLead.id,
      href: salesLead.href,
      name: salesLead.name,
      description: salesLead.description,
      "@type": salesLead["@type"],

      telephoneNo: salesLead.telephoneNo,
      firstName: salesLead.firstName,
      lastName: salesLead.lastName,
      nic: salesLead.nic,
      conatctTelNo: salesLead.conatctTelNo,
      leadId: salesLead.telephoneNo
        ? salesLead.leadId
        : undefined,
    });
  } catch (error) {
    const status =
      error.statusCode ||
      (error.name === "ValidationError" ? 400 : 500);

    return res.status(status).json({
      code: String(status),
      reason:
        status === 400
          ? "Bad Request"
          : "Internal Server Error",
      message:
        status === 400
          ? error.message
          : "Unable to create sales lead",
    });
  }
};

module.exports = {
  createSalesLead,
};