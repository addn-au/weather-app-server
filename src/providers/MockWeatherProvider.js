import { WeatherStrategy } from './WeatherStrategy.js';

const MOCK_PROVIDER_15_DAY_FORECAST = [
    { date: '2026-12-03', tempMax: 24, tempMin: 14, temperature: 22.5, conditions: 'Partly Cloudy', humidity: 55, precipProb: 20, windSpeed: 16, uvIndex: 6 },
    { date: '2026-12-04', tempMax: 26, tempMin: 15, temperature: 24.0, conditions: 'Sunny', humidity: 48, precipProb: 10, windSpeed: 12, uvIndex: 8 },
    { date: '2026-12-05', tempMax: 21, tempMin: 13, temperature: 18.5, conditions: 'Light Rain', humidity: 72, precipProb: 80, windSpeed: 24, uvIndex: 3 },
    { date: '2026-12-06', tempMax: 23, tempMin: 12, temperature: 20.0, conditions: 'Clear', humidity: 50, precipProb: 5, windSpeed: 14, uvIndex: 7 },
    { date: '2026-12-07', tempMax: 25, tempMin: 14, temperature: 23.0, conditions: 'Sunny', humidity: 45, precipProb: 0, windSpeed: 11, uvIndex: 9 },
    { date: '2026-12-08', tempMax: 22, tempMin: 14, temperature: 19.5, conditions: 'Cloudy', humidity: 60, precipProb: 60, windSpeed: 19, uvIndex: 4 },
    { date: '2026-12-09', tempMax: 20, tempMin: 11, temperature: 17.5, conditions: 'Showers', humidity: 78, precipProb: 90, windSpeed: 28, uvIndex: 2 },
    { date: '2026-12-10', tempMax: 22, tempMin: 12, temperature: 19.0, conditions: 'Partly Cloudy', humidity: 58, precipProb: 15, windSpeed: 17, uvIndex: 6 },
    { date: '2026-12-11', tempMax: 25, tempMin: 14, temperature: 22.0, conditions: 'Sunny', humidity: 46, precipProb: 5, windSpeed: 13, uvIndex: 8 },
    { date: '2026-12-12', tempMax: 27, tempMin: 16, temperature: 24.5, conditions: 'Clear', humidity: 42, precipProb: 0, windSpeed: 10, uvIndex: 9 },
    { date: '2026-12-13', tempMax: 24, tempMin: 15, temperature: 21.5, conditions: 'Partly Cloudy', humidity: 54, precipProb: 25, windSpeed: 15, uvIndex: 7 },
    { date: '2026-12-14', tempMax: 19, tempMin: 12, temperature: 16.5, conditions: 'Rain', humidity: 82, precipProb: 85, windSpeed: 26, uvIndex: 2 },
    { date: '2026-12-15', tempMax: 21, tempMin: 11, temperature: 18.0, conditions: 'Cloudy', humidity: 65, precipProb: 40, windSpeed: 20, uvIndex: 4 },
    { date: '2026-12-16', tempMax: 23, tempMin: 13, temperature: 20.5, conditions: 'Partly Cloudy', humidity: 52, precipProb: 10, windSpeed: 14, uvIndex: 7 },
    { date: '2026-12-17', tempMax: 26, tempMin: 15, temperature: 23.5, conditions: 'Sunny', humidity: 47, precipProb: 5, windSpeed: 12, uvIndex: 8 },
];


/**
 * Mock implementation of a weather provider for testing purposes.
 * @extends WeatherStrategy
 */
export class MockWeatherProvider extends WeatherStrategy {
    constructor() {
        super('mock');
    }

    async getWeather(city, days = 1) {
        // Return deterministic mock weather payload
        return {
            city: city,
            timezone: 'Australia/Melbourne',
            temperature: 22.5,
            conditions: 'Partly Cloudy',
            humidity: 55,
            windSpeed: 0.3,
            uvIndex: 10,
            forecast: MOCK_PROVIDER_15_DAY_FORECAST.slice(0, days),
            provider: 'mock',
        };
    }
}