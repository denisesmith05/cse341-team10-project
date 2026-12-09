
import { Router } from 'express';
import {
    getAllTicketClasses,
    getTicketClassesForDay
} from '../controllers/ticket-classes.js';

import { trainsApi } from './trains.js';
import { getTripSchedulesHandler } from '../controllers/trips.js';
import tripsApiRouter from './trips-api.js';
import bookingsApiRouter from './bookings-api.js';
import usersApiRouter from './users-api.js';

const router = Router();

/**
 * @swagger
 * /api/ticket-classes:
 *   get:
 *     summary: Get ticket classes
 *     description: Retrieve all ticket classes or filter them by availability day.
 *     tags: [Ticket Classes]
 *     parameters:
 *       - in: query
 *         name: day
 *         required: false
 *         schema:
 *           type: string
 *           enum: [monday, tuesday, wednesday, thursday, friday, saturday, sunday]
 *         description: Optional day of the week to filter available ticket classes.
 *     responses:
 *       200:
 *         description: List of ticket classes, optionally filtered by day.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/TicketClass'
 *       400:
 *         description: Missing or invalid day
 *       500:
 *         description: Failed to fetch ticket classes
 */
router.get('/ticket-classes', (req, res) => {
    if (req.query.day !== undefined) {
        return getTicketClassesForDay(req, res);
    }

    return getAllTicketClasses(req, res);
});

// Trains API
router.get('/trains', trainsApi);

/**
 * @swagger
 * /api/trips/{id}/schedules:
 *   get:
 *     summary: Retrieve schedules for a specific trip
 *     description: Returns active schedules for a trip, ordered by departure time. Optionally filter by operating month.
 *     tags: [Trips]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Unique identifier of the trip.
 *         schema:
 *           type: string
 *         example: alpine-panorama
 *       - in: query
 *         name: month
 *         required: false
 *         description: Filter schedules by month of operation (1-12).
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         example: 4
 *     responses:
 *       200:
 *         description: Active schedules retrieved successfully. An empty array is returned if the trip does not operate in the requested month.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *                   tripId:
 *                     type: string
 *                     example: alpine-panorama
 *                   departureTime:
 *                     type: string
 *                     example: '08:30'
 *                   arrivalTime:
 *                     type: string
 *                     example: '13:00'
 *                   daysOfWeek:
 *                     type: array
 *                     items:
 *                       type: string
 *                     example: [monday, tuesday, wednesday]
 *                   status:
 *                     type: boolean
 *                     example: true
 *       400:
 *         description: The month parameter is not an integer between 1 and 12.
 *       500:
 *         description: Internal server error.
 */
router.get('/trips/:id/schedules', getTripSchedulesHandler);

// Trips API
router.use('/trips', tripsApiRouter);

// Bookings API
router.use('/bookings', bookingsApiRouter);

// Users API
router.use('/users', usersApiRouter);

export default router;
