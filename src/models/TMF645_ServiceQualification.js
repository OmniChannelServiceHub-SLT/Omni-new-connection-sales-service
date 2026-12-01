
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const dpSchema = new mongoose.Schema(
  {
    rtom: String,
    location: String,
    eQ_NAME: String,
    type: String,
    locN_X: String,
    locN_Y: String,
    distance: String,
    occupide: String,
    free: String,
    eQ_INDEX: String,
    lea: String,
    status: String,
  },
  { _id: false }
);

const serviceQualificationSchema = new mongoose.Schema(
  {
    // Internal record classification
    recordType: {
      type: String,
      required: true,
      enum: [
        "checkService",
        "resourceReservation",
        "city",
        "checkServiceQualification",
        "queryServiceQualification",
      ],
      index: true,
    },

    // TMF645 common attributes
    id: {
      type: String,
      required: true,
      default: () => randomUUID(),
      unique: true,
    },

    href: String,

    "@type": String,
    "@baseType": String,
    "@schemaLocation": String,

    description: String,
    externalId: String,
    state: String,

    serviceQualificationDate: Date,
    expectedQualificationDate: Date,
    effectiveQualificationDate: Date,
    expirationDate: Date,

    // TMF645 CheckServiceQualification
    serviceQualificationItem: {
      type: [mongoose.Schema.Types.Mixed],
      default: undefined,
    },

    qualificationResult: String,
    provideAlternative: Boolean,
    provideUnavailabilityReason: Boolean,
    provideOnlyAvailable: Boolean,

    // TMF645 QueryServiceQualification
    searchCriteria: {
      type: mongoose.Schema.Types.Mixed,
    },

    // Additional qualification attributes
    relatedParty: {
      type: [mongoose.Schema.Types.Mixed],
      default: undefined,
    },

    // SLT common attributes
    rtom: String,
    eqtype: String,
    longitude: String,
    latitude: String,

    // SLT A107 - Check Service
    dpexist: String,

    dplist: {
      type: [dpSchema],
      default: undefined,
    },

    // SLT A108 - Resource Reservation
    service_type: String,
    mobileno: String,
    nic: String,
    facilityreserved: String,
    noreserved: String,
    result: String,

    // SLT A109 - City
    city: String,
    status: String,
    district: String,
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "tmf645_servicequalifications",
  }
);

module.exports = mongoose.model(
  "TMF645_ServiceQualification",
  serviceQualificationSchema
);
