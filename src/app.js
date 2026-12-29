import Fastify from 'fastify';
import { WeatherApiError } from './errors/WeatherApiError.js';

/**
 * Parses and validates the "days" query parameter.
 * @param {string} rawDays - The raw value of the "days" query parameter.
 * @returns {number} The validated number of days.
 */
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

/**
 * Builds and configures the Fastify application.
 * @param {Object} param0 - The configuration options.
 * @param {WeatherService} param0.weatherService - The weather service instance.
 * @returns {FastifyInstance} The configured Fastify instance.
 */
export function buildApp({ weatherService }) {
    const app = Fastify({ logger: true });

    /**
     * Route to fetch weather data for a given city.
     * @route GET /api/weather/:city
     * @param {string} city - The name of the city for which to fetch weather data.
     * @query {number} days - The number of days of forecast data to retrieve.
     * @returns {Promise<Object>} A promise resolving to an object containing the source of the data ('cache' or 'provider') and the weather data itself.
     */
    app.get('/api/weather/:city', async (request, reply) => {
        const { city } = request.params;
        if (!city || city.trim() === '') {
            throw new WeatherApiError('City parameter is required', 400, 'BAD_REQUEST');
        }

        const days = parseDays(request.query.days);
        const result = await weatherService.fetchWeather(city, days);
        return reply.code(200).send(result);
    });

    /**
     * Centralized error handler for the Fastify application.
     * @param {Error} error - The error object.
     * @param {Object} request - The request object.
     * @param {Object} reply - The reply object.
     */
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