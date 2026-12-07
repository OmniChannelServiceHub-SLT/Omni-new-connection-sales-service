const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const quoteManagementSchema = new mongoose.Schema(
  {
    // Internal record classification
    recordType: {
      type: String,
      required: true,
      enum: ["productOfferingCon", "quote"],
      index: true,
    },

    // Common identifier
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

    // TMF648 Quote attributes
    category: String,
    description: String,
    externalId: String,
    version: String,

    state: String,

    instantSyncQuote: Boolean,

    // Quote date attributes
    quoteDate: Date,
    effectiveQuoteCompletionDate: Date,
    expectedFulfillmentStartDate: Date,
    expectedQuoteCompletionDate: Date,
    requestedQuoteCompletionDate: Date,

    validFor: {
      type: mongoose.Schema.Types.Mixed,
    },

    // Quote items
    quoteItem: {
      type: [mongoose.Schema.Types.Mixed],
      default: undefined,
      required: function () {
        return this.recordType === "quote";
      },
    },

    quoteTotalPrice: {
      type: [mongoose.Schema.Types.Mixed],
      default: undefined,
    },

    quoteAuthorization: {
      type: [mongoose.Schema.Types.Mixed],
      default: undefined,
    },

    relatedParty: {
      type: [mongoose.Schema.Types.Mixed],
      default: undefined,
    },

    agreement: {
      type: [mongoose.Schema.Types.Mixed],
      default: undefined,
    },

    billingAccount: {
      type: mongoose.Schema.Types.Mixed,
    },

    contactMedium: {
      type: [mongoose.Schema.Types.Mixed],
      default: undefined,
    },

    note: {
      type: [mongoose.Schema.Types.Mixed],
      default: undefined,
    },

    productOfferingQualification: {
      type: [mongoose.Schema.Types.Mixed],
      default: undefined,
    },

    // SLT A140 - Product Offering Connection
    BB_TYPE: {
      type: String,
      required: function () {
        return this.recordType === "productOfferingCon";
      },
    },

    INITIAL_FEE: {
      type: String,
      required: function () {
        return this.recordType === "productOfferingCon";
      },
    },

    DESCRIPTION: {
      type: String,
      required: function () {
        return this.recordType === "productOfferingCon";
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
    minimize: false,
    collection: "tmf648_quotemanagements",
  }
);

module.exports = mongoose.model(
  "TMF648_QuoteManagement",
  quoteManagementSchema
);