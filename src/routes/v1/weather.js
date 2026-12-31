import { WeatherApiError } from '../../errors/WeatherApiError.js';

/**
 * Parses and validates the "days" query parameter.
 * @param {string} rawDays - The raw value of the "days" query parameter.
 * @returns {number} The validated number of days.
 */
function parseDays(rawDays) {
  const days = rawDays === undefined ? 1 : Number(rawDays);
  if (!Number.isInteger(days) || days < 1 || days > 15) {
    throw new WeatherApiError(
      'Query parameter "days" must be an integer between 1 and 15',
      400,
      'BAD_REQUEST'
    );
  }
  return days;
}

/**
 * Registers v1 weather routes under the Fastify plugin scope.
 *
 * @param {import('fastify').FastifyInstance} app - Fastify instance.
 * @param {object} options - Plugin options.
 * @param {import('../../services/WeatherService.js').default} options.weatherService - Injected weather service.
 */
export default async function weatherRoutesV1(app, { weatherService }) {
  /**
   * GET /weather/:city (mounted at /api/v1/weather/:city)
   * Fetches normalized weather data for a city name or "lat,lon" coordinate string.
   */
  app.get('/weather/:city', async (request, reply) => {
    const { city } = request.params;
    const { days } = request.query;

    // Validate city parameter
    if (!city || city.trim() === '') {
      return reply.status(400).send({
        error: 'BAD_REQUEST',
        message: 'City parameter is required',
      });
    }

    // Parse and validate optional days query parameter
    const forecastDays = days === undefined ? 1 : Number(days);
    if (!Number.isInteger(forecastDays) || forecastDays < 1 || forecastDays > 15) {
      return reply.status(400).send({
        error: 'BAD_REQUEST',
        message: 'Query parameter "days" must be an integer between 1 and 15',
      });
    }

    try {
      const result = await weatherService.fetchWeather(city.trim(), forecastDays);
      return reply.status(200).send(result);
    } catch (error) {
      if (error instanceof WeatherApiError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }

      request.log.error(error);
      return reply.status(500).send({
        error: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred while fetching weather data',
      });
    }
  });
}
