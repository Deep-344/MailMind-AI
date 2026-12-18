
const mongoose = require("mongoose");

const emailSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      required: true,
    },
    to: { type: String, default: "" },
    sent: { type: Boolean, default: false },

    draft: {
    type: Boolean,
    default: false,
  },

    id: {
    type: Number,
    unique: true,
    },
    subject: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ["High", "Medium", "Low"],
      default: "Medium",
    },
    category: {
      type: String,
      default: "Other",
    },
    read: {
      type: Boolean,
      default: false,
    },
    starred: {
      type: Boolean,
      default: false,
    },
    analyzed: {
    type: Boolean,
    default: false,
    },
      archived: {
      type: Boolean,
      default: false,
    },
      trashed: {
      type: Boolean, 
      default: false ,
    },
    
  },
  { timestamps: true }
);

module.exports = mongoose.model("Email", emailSchema);
