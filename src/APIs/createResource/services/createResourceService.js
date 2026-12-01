
const ServiceQualification = require(
  "../../../models/TMF645_ServiceQualification"
);

const createResourceService = async (data) => {
  // Existing SLT sample response - mock only
  const result = {
    facilityreserved: "Y",
    noreserved: "0112233746",
    result: "NF000505",
  };

  await ServiceQualification.create({
    ...data,
    recordType: "resourceReservation",
    ...result,
  });

  return result;
};

module.exports = {
  createResourceService,
};
