
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const salesLeadSchema = new mongoose.Schema(
  {
    // TMF699 attributes
    id: {
      type: String,
      required: true,
      default: () => randomUUID(),
      unique: true,
    },

    href: {
      type: String,
      required: true,
      default: function () {
        return `/tmf-api/sales/v4/salesLead/${this.id}`;
      },
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
    },

    creationDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    status: {
      type: String,
      required: true,
      default: "new",
    },

    statusChangeDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    "@type": {
      type: String,
      default: "SalesLead",
    },

    // SLT A26 attributes
    telephoneNo: String,
    firstName: String,
    lastName: String,
    nic: String,
    conatctTelNo: String,

    // SLT A150 attributes
    servicetype: String,

    // SLT Lead ID
    leadId: String,
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model(
  "TMF699_SalesLead",
  salesLeadSchema
);
