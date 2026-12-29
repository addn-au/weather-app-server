/**
 * Base class for weather strategy implementations, defining the interface all concrete strategies must implement.
 * Subclasses must override the abstract `getWeather` method to provide specific data-fetching logic.
 * @abstract
 */
export class WeatherStrategy {
    /**
     * Constructs a WeatherStrategy instance with a specified provider name.
     * @param {string} name - The name of the weather provider (e.g., 'visualcrossing', 'mock').
     * @throws {Error} Throws an error if the provider name is not provided.
     */
    constructor(name) {
        if (!name) {
            throw new Error('WeatherStrategy subclasses must provide a provider name');
        }
        this.name = name;
    }

    /**
     * Fetches weather data for a given city and number of days.
     * @param {string} city - The city for which to fetch weather data.
     * @param {number} days - The number of days of forecast data to retrieve.
     * @returns {Promise<Object>} A promise resolving to the weather data.
     * @throws {Error} Throws an error if the method is not implemented by subclasses.
     */
    async getWeather(city, days = 1) { throw new Error('getWeather method must be implemented by subclasses'); }
}
