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
        daysOfWeek: {
            type: [String],
            required: true,
        },
        status: {
            type: Boolean,
            required: true,
        },
        month: {
            type: Number,
            min: 1,
            max: 12,
        },
    },
    {
        timestamps: true,
    }
);

const Schedule = mongoose.model('Schedule', scheduleSchema);

export default Schedule;