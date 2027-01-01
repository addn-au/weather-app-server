import Fastify from 'fastify';
import weatherRoutesV1 from './routes/v1/weather.js';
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
    if (!weatherService) {
        throw new Error('weatherService dependency is required to build the app');
    }
    const app = Fastify({ logger: true });

    /**
     * Mounts the v1 weather routes under the /api/v1 prefix.
     * @see weatherRoutesV1 for the actual route definitions.
     */
    app.register(weatherRoutesV1, {
        prefix: '/api/v1',
        weatherService,
    });

    /**
    * Temporary legacy alias for v1 weather routes.
    * This allows clients to access the v1 weather routes under the /api prefix. -> GET /api/weather/:city
    * @see weatherRoutesV1 for the actual route definitions.
    */
    app.register(weatherRoutesV1, {
        prefix: '/api',
        weatherService,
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