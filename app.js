
const express = require("express");
const cors = require("cors");

const createSalesLeadRoutes = require("./src/APIs/createSalesLead/routes/createSalesLeadRoutes");
const createCheckServiceRoutes = require("./src/APIs/createCheckService/routes/createCheckServiceRoutes");
const createResourceRoutes = require("./src/APIs/createResource/routes/createResourceRoutes");
const listCityRoutes = require("./src/APIs/listCity/routes/listCityRoutes");
const listProductOfferingConRoutes = require("./src/APIs/listProductOfferingCon/routes/listProductOfferingConRoutes");
const createSalesLeadARoutes = require("./src/APIs/createSalesLeadA/routes/createSalesLeadARoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "UP",
    service: "New Connection & Sales Service",
  });
});

// TMF699 - CTK Passed
app.use("/tmf-api/sales/v4", createSalesLeadRoutes);
app.use("/tmf-api/sales/v4", createSalesLeadARoutes);

// TMF699 backward compatibility
app.use("/tmf-api/salesManagement/v4", createSalesLeadRoutes);
app.use("/tmf-api/salesManagement/v4", createSalesLeadARoutes);

// TMF645 - Standard base path
app.use(
  "/tmf-api/serviceQualificationManagement/v4",
  createCheckServiceRoutes
);

app.use(
  "/tmf-api/serviceQualificationManagement/v4",
  createResourceRoutes
);

app.use(
  "/tmf-api/serviceQualificationManagement/v4",
  listCityRoutes
);

// TMF645 - Existing routes
app.use(
  "/tmf-api/serviceQualification/v4",
  createCheckServiceRoutes
);

app.use(
  "/tmf-api/resourceActivation/v4",
  createResourceRoutes
);

app.use(
  "/tmf-api/serviceQualification/v4",
  listCityRoutes
);

// TMF648 - Quote Management
// Standard Base Path

app.use(
  "/tmf-api/quoteManagement/v4",
  listProductOfferingConRoutes
);

// TMF648 - Existing SLT A140 Route
// Backward Compatibility

app.use(
  "/tmf-api/productOffering/v4",
  listProductOfferingConRoutes
);

module.exports = app;