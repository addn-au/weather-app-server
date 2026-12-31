import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import Fastify from 'fastify';
import weatherRoutesV1 from '../../../../routes/v1/weather.js';
import { WeatherApiError } from '../../../../errors/WeatherApiError.js';

describe('GET /api/v1/weather/:city (weatherRoutesV1)', () => {
  let app;
  let mockWeatherService;

  beforeEach(async () => {
    mockWeatherService = {
      fetchWeather: vi.fn(),
    };

    app = Fastify();
    await app.register(weatherRoutesV1, {
      prefix: '/api/v1',
      weatherService: mockWeatherService,
    });
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns 200 and weather payload when a valid city is provided (defaults to 1 day)', async () => {
    const mockPayload = {
      source: 'live',
      data: {
        city: 'Melbourne',
        temperature: 22.5,
        conditions: 'Clear',
      },
    };
    mockWeatherService.fetchWeather.mockResolvedValueOnce(mockPayload);

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/weather/Melbourne',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(mockPayload);
    expect(mockWeatherService.fetchWeather).toHaveBeenCalledTimes(1);
    expect(mockWeatherService.fetchWeather).toHaveBeenCalledWith('Melbourne', 1);
  });

  it('trims whitespace and supports encoded "lat,lon" coordinate strings', async () => {
    const mockPayload = {
      source: 'cache',
      data: { city: '-37.8136,144.9631', temperature: 19 },
    };
    mockWeatherService.fetchWeather.mockResolvedValueOnce(mockPayload);

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/weather/%20-37.8136%2C144.9631%20?days=7',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual(mockPayload);
    expect(mockWeatherService.fetchWeather).toHaveBeenCalledWith(
      '-37.8136,144.9631',
      7
    );
  });

  it('returns 400 when city parameter is whitespace only', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/weather/%20%20%20',
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      error: 'BAD_REQUEST',
      message: 'City parameter is required',
    });
    expect(mockWeatherService.fetchWeather).not.toHaveBeenCalled();
  });

  it('returns 400 when "days" query parameter is non-integer or out of range (1–15)', async () => {
    const invalidUrls = [
      '/api/v1/weather/Melbourne?days=0',
      '/api/v1/weather/Melbourne?days=16',
      '/api/v1/weather/Melbourne?days=-2',
      '/api/v1/weather/Melbourne?days=3.5',
      '/api/v1/weather/Melbourne?days=abc',
    ];

    for (const url of invalidUrls) {
      const response = await app.inject({ method: 'GET', url });
      expect(response.statusCode).toBe(400);
      expect(response.json()).toEqual({
        error: 'BAD_REQUEST',
        message: 'Query parameter "days" must be an integer between 1 and 15',
      });
    }

    expect(mockWeatherService.fetchWeather).not.toHaveBeenCalled();
  });

  it('maps WeatherApiError statusCode and code cleanly (e.g., 404 Not Found)', async () => {
    mockWeatherService.fetchWeather.mockRejectedValueOnce(
      new WeatherApiError('City not found', 404, 'NOT_FOUND')
    );

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/weather/Atlantis',
    });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({
      error: 'NOT_FOUND',
      message: 'City not found',
    });
  });

  it('returns 500 INTERNAL_SERVER_ERROR on unexpected service exceptions', async () => {
    mockWeatherService.fetchWeather.mockRejectedValueOnce(
      new Error('Unexpected database or memory crash')
    );

    const response = await app.inject({
      method: 'GET',
      url: '/api/v1/weather/Melbourne',
    });

    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({
      error: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred while fetching weather data',
    });
  });
});