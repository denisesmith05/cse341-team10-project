import Schedule from "./schemas/schedules.js"; 

const getSchedulesByTripId = async (tripId, month) => {
    const query = { tripId };

    if (month !== undefined) {
        query.month = month;
    }
    return Schedule.find(query).lean();
};

export { getSchedulesByTripId };