
const {
  createResourceService,
} = require("../services/createResourceService");

const createResource = async (req, res) => {
  try {
    // Support legacy query parameters and JSON body
    const input = {
      ...req.body,
      ...req.query,
    };

    const requiredFields = [
      "service_type",
      "mobileno",
      "nic",
      "rtom",
      "eqtype",
      "longitude",
      "latitude",
    ];

    const data = {};

    for (const field of requiredFields) {
      if (
        typeof input[field] !== "string" ||
        !input[field].trim()
      ) {
        return res.status(400).json({
          code: "400",
          reason: `${field} is required`,
        });
      }

      data[field] = input[field].trim();
    }

    const result = await createResourceService(data);

    return res.status(200).json({
      isSuccess: true,
      errorMessege: null,
      exceptionDetail: null,
      dataBundle: result,
      errorShow: null,
      errorCode: null,
    });
  } catch (error) {
    return res.status(500).json({
      isSuccess: false,
      errorMessege: "Unable to reserve resource",
      exceptionDetail: null,
      dataBundle: null,
      errorShow: null,
      errorCode: "500",
    });
  }
};

module.exports = {
  createResource,
};
