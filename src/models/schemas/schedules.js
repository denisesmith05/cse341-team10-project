import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      required: true,
      unique: true,
    },
    tripId: {
      type: String,
      required: true,
      trim: true,
    },
    departureTime: {
      type: String,
      required: true,
      trim: true,
    },
    arrivalTime: {
      type: String,
      required: true,
      trim: true,
    },
    availableSeats: {
      type: Number,
      required: true,
    },
    month: {
      type: Number,
      required: false,
      min: 1,
      max: 12,
    }
  },
  {
    timestamps: true,
  }
);

const schedule = mongoose.model('Schedule', scheduleSchema);

export default schedule;