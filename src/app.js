import Fastify from 'fastify';
import { WeatherApiError } from './errors/WeatherApiError.js';

// Helper function to parse and validate the "days" query parameter
function parseDays(rawDays) {
    const days = rawDays === undefined ? 1 : Number(rawDays);
    if (!Number.isInteger(days) || days < 1 || days > 7) {
        throw new WeatherApiError(
            'Query parameter "days" must be an integer between 1 and 7',
            400,
            'BAD_REQUEST'
        );
    }
    return days;
}

// Build and configure the Fastify application
// This function takes a weatherService instance as a dependency and sets up the routes and error handling
export function buildApp({ weatherService }) {
    const app = Fastify({ logger: true });

    // 1. Search by city name: GET /api/weather/:city?days=7
    // Route to fetch weather data for a given city
    app.get('/api/weather/:city', async (request, reply) => {
        const { city } = request.params;
        if (!city || city.trim() === '') {
            throw new WeatherApiError('City parameter is required', 400, 'BAD_REQUEST');
        }

        const days = parseDays(request.query.days);
        const result = await weatherService.fetchWeather(city, days);
        return reply.code(200).send(result);
    });

    // Centralized error handler
    app.setErrorHandler((error, request, reply) => {
        if (error instanceof WeatherApiError) {
            return reply.code(error.statusCode).send({
                error: error.code,
                message: error.message,
            });
        }

        // Unhandled crashes return 500
        return reply.code(500).send({
            error: 'INTERNAL_SERVER_ERROR',
            message: 'An unexpected error occurred',
        });
    });

    return app;
}