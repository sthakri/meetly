import mongoose, { Schema } from "mongoose";

const guestSessionSchema = new Schema(
  {
    guestId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    guestName: {
      type: String,
      required: true,
    },
    meetingCode: {
      type: String,
      required: true,
      index: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    socketId: {
      type: String,
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// TTL index - MongoDB will automatically delete documents after expiresAt time
guestSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index for efficient querying
guestSessionSchema.index({ meetingCode: 1, isActive: 1 });

// Method to update last activity
guestSessionSchema.methods.updateActivity = function () {
  this.lastActiveAt = new Date();
  return this.save();
};

// Static method to find active guest sessions by meeting code
guestSessionSchema.statics.findActiveSessions = function (meetingCode) {
  return this.find({
    meetingCode,
    isActive: true,
    expiresAt: { $gt: new Date() },
  });
};

// Static method to deactivate session
guestSessionSchema.statics.deactivateSession = function (guestId) {
  return this.findOneAndUpdate({ guestId }, { isActive: false }, { new: true });
};

const GuestSession = mongoose.model("GuestSession", guestSessionSchema);

export { GuestSession };
