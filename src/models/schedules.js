import Schedule from "./schemas/schedules.js"; 

const getSchedulesByTripId = async (tripId, month) => {
    const query = { tripId };
    if (month) {
        query.month = month;
    }
    return Schedule.find(query).lean();
};

export { getSchedulesByTripId };