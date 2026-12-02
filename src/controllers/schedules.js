import { getSchedulesByTripId } from '../models/schedules.js';

const getSchedulesForTrip = async (req, res) => {
    const tripId = req.params.id;
    const month = req.query.month
        ? Number(req.query.month)
        : undefined;

    if (!tripId) {
        return res.status(400).json({ error: 'Trip ID is required' });
    }

    if (
        month !== undefined &&
        (!Number.isInteger(month) || month < 1 || month > 12)
    ) {
        return res.status(400).json({ error: 'Month must be between 1 and 12' });
    }

    try {
        const schedules = await getSchedulesByTripId(tripId, month);
        return res.status(200).json(schedules);
    } catch (error) {
        console.error('Error fetching schedules:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

export { getSchedulesForTrip };