import Schedule from "./schemas/schedules"; 

const getSchedulesByTripId = async (tripId, month) => {
    const query = { tripId };
    if (month) {
        query.month = month;
    }
    return Schedule.find(query).lean();
};

export { getSchedulesByTripId };