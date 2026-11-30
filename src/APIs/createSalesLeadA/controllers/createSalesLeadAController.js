
const {
  createSalesLeadAService,
} = require("../services/createSalesLeadAService");

const createSalesLeadA = async (req, res) => {
  try {
    const { servicetype } = req.body;

    const result = await createSalesLeadAService({
      servicetype,
    });

    return res.status(200).json({
      isSuccess: true,
      errorMessege: null,
      exceptionDetail: null,
      dataBundle: result,
      errorShow: null,
      errorCode: null,
    });
  } catch (error) {
    const status =
      error.statusCode ||
      (error.name === "ValidationError" ? 400 : 500);

    return res.status(status).json({
      isSuccess: false,
      errorMessege:
        status === 400
          ? error.message
          : "Internal Server Error",
      exceptionDetail: null,
      dataBundle: null,
      errorShow: null,
      errorCode: String(status),
    });
  }
};

module.exports = {
  createSalesLeadA,
};