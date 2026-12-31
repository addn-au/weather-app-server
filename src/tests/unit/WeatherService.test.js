import { describe, expect, it, vi, beforeEach } from 'vitest';
import NodeCache from 'node-cache';
import { WeatherService } from '../../services/WeatherService.js';

const MOCK_15_DAY_FORECAST = [
    { datetime: '2026-12-03', tempmax: 24, tempmin: 14, temp: 22.5, conditions: 'Partly Cloudy', humidity: 55, precipprob: 20, windspeed: 16, uvindex: 6 },
    { datetime: '2026-12-04', tempmax: 26, tempmin: 15, temp: 24.0, conditions: 'Sunny', humidity: 48, precipprob: 10, windspeed: 12, uvindex: 8 },
    { datetime: '2026-12-05', tempmax: 21, tempmin: 13, temp: 18.5, conditions: 'Light Rain', humidity: 72, precipprob: 80, windspeed: 24, uvindex: 3 },
    { datetime: '2026-12-06', tempmax: 23, tempmin: 12, temp: 20.0, conditions: 'Clear', humidity: 50, precipprob: 5, windspeed: 14, uvindex: 7 },
    { datetime: '2026-12-07', tempmax: 25, tempmin: 14, temp: 23.0, conditions: 'Sunny', humidity: 45, precipprob: 0, windspeed: 11, uvindex: 9 },
    { datetime: '2026-12-08', tempmax: 22, tempmin: 14, temp: 19.5, conditions: 'Cloudy', humidity: 60, precipprob: 60, windspeed: 19, uvindex: 4 },
    { datetime: '2026-12-09', tempmax: 20, tempmin: 11, temp: 17.5, conditions: 'Showers', humidity: 78, precipprob: 90, windspeed: 28, uvindex: 2 },
    { datetime: '2026-12-10', tempmax: 22, tempmin: 12, temp: 19.0, conditions: 'Partly Cloudy', humidity: 58, precipprob: 15, windspeed: 17, uvindex: 6 },
    { datetime: '2026-12-11', tempmax: 25, tempmin: 14, temp: 22.0, conditions: 'Sunny', humidity: 46, precipprob: 5, windspeed: 13, uvindex: 8 },
    { datetime: '2026-12-12', tempmax: 27, tempmin: 16, temp: 24.5, conditions: 'Clear', humidity: 42, precipprob: 0, windspeed: 10, uvindex: 9 },
    { datetime: '2026-12-13', tempmax: 24, tempmin: 15, temp: 21.5, conditions: 'Partly Cloudy', humidity: 54, precipprob: 25, windspeed: 15, uvindex: 7 },
    { datetime: '2026-12-14', tempmax: 19, tempmin: 12, temp: 16.5, conditions: 'Rain', humidity: 82, precipprob: 85, windspeed: 26, uvindex: 2 },
    { datetime: '2026-12-15', tempmax: 21, tempmin: 11, temp: 18.0, conditions: 'Cloudy', humidity: 65, precipprob: 40, windspeed: 20, uvindex: 4 },
    { datetime: '2026-12-16', tempmax: 23, tempmin: 13, temp: 20.5, conditions: 'Partly Cloudy', humidity: 52, precipprob: 10, windspeed: 14, uvindex: 7 },
    { datetime: '2026-12-17', tempmax: 26, tempmin: 15, temp: 23.5, conditions: 'Sunny', humidity: 47, precipprob: 5, windspeed: 12, uvindex: 8 },
];

describe('WeatherService Unit Tests', () => {
    let mockProvider;
    let weatherService;
    let cache;

    beforeEach(() => {
        // 1. Create a fresh mock provider before each test
        mockProvider = {
            getWeather: vi.fn(),
        };

        // 2. Use a real NodeCache instance (it runs in-memory and is very fast)
        cache = new NodeCache({ stdTTL: 600 });

        // 3. Inject dependencies into the service
        weatherService = new WeatherService(mockProvider, cache);
    });

    it('fetches from provider and caches data on a cache miss', async () => {
        const mockWeatherData = {
            city: 'Melbourne',
            temperature: 22.5,
            conditions: 'Partly Cloudy',
            forecast: MOCK_15_DAY_FORECAST.slice(0, 7)
        };

        mockProvider.getWeather.mockResolvedValueOnce(mockWeatherData);

        const result = await weatherService.fetchWeather('Melbourne', 7);

        expect(result).toEqual({
            source: 'provider',
            data: mockWeatherData,
        });
        expect(mockProvider.getWeather).toHaveBeenCalledTimes(1);
        expect(mockProvider.getWeather).toHaveBeenCalledWith('Melbourne', 7);

        // Verify the data was actually saved in the cach7
        expect(cache.get('weather:melbourne:7')).toEqual(mockWeatherData);
    });

    it('returns cached data without calling provider on a cache hit', async () => {
        const cachedWeatherData = {
            city: 'Sydney',
            temp: 18,
            condition: 'Cloudy',
            forecast: MOCK_15_DAY_FORECAST.slice(0, 7)
        };
        cache.set('weather:sydney:7', cachedWeatherData);

        const result = await weatherService.fetchWeather('Sydney', 7);

        expect(result).toEqual({
            source: 'cache',
            data: cachedWeatherData,
        });
        // Provider should not be touched
        expect(mockProvider.getWeather).not.toHaveBeenCalled();
    });

    it('normalizes city names (casing and whitespace) for cache lookups', async () => {
        const mockWeatherData = {
            city: 'Brisbane',
            temp: 25,
            condition: 'Clear',
            forecast: MOCK_15_DAY_FORECAST.slice(0, 7)
        };
        mockProvider.getWeather.mockResolvedValueOnce(mockWeatherData);

        // First call populates the cache
        await weatherService.fetchWeather('Brisbane');

        // Second call uses messy formatting
        const result = await weatherService.fetchWeather('  bRiSbAnE   ');

        expect(result).toEqual({
            source: 'cache',
            data: mockWeatherData,
        });
        expect(mockProvider.getWeather).toHaveBeenCalledTimes(1);
    });

    it('propagates errors and does not cache failed provider responses', async () => {
        const apiError = new Error('Provider API timeout');
        mockProvider.getWeather.mockRejectedValueOnce(apiError);

        // Expect the service to reject with the provider's error
        await expect(weatherService.fetchWeather('Perth')).rejects.toThrow(
            'Provider API timeout'
        );

        // Ensure nothing was written to the cache
        expect(cache.get('weather:perth')).toBeUndefined();
    });
});
