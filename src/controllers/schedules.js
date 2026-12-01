import { getSchedulesByTripId } from '../models/schedules.js';

const getSchedulesForTrip = async (req, res) => {
  const { tripId, month } = req.query;

  if (!tripId) {
    return res.status(400).json({ error: 'tripId is required' });
  }

  try {
    const schedules = await getSchedulesByTripId(tripId, month);
    return res.status(200).json(schedules);
  } catch (error) {
    console.error('Error fetching schedules:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

const getSchedulesForTripAndMonth = async (req, res) => {
  const { tripId, month } = req.query;

  if (!tripId || !month) {
    return res.status(400).json({ error: 'tripId and month are required' });
  }

  try {
    const schedules = await getSchedulesByTripId(tripId, month);
    return res.status(200).json(schedules);
  } catch (error) {
    console.error('Error fetching schedules:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

export { getSchedulesForTrip, getSchedulesForTripAndMonth };