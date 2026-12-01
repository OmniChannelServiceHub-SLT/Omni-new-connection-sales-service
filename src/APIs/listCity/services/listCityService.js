
const ServiceQualification = require(
  "../../../models/TMF645_ServiceQualification"
);

const listCityService = async () => {
  const cities = await ServiceQualification.find({
    recordType: "city",
  })
    .select(
      "rtom city latitude longitude status district -_id"
    )
    .sort({ city: 1 })
    .lean();

  return cities;
};

module.exports = {
  listCityService,
};
