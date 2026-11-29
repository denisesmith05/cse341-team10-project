import schedule from "./schemas/schedules"; 

const getSchedulesByTripId = async (tripId, month) => {
    return schedule.find({ tripId, month }).lean();
};

export { getSchedulesByTripId };