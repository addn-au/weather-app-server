import NodeCache from 'node-cache';

/**
 * Service responsible for fetching weather data from a cache or an injected weather provider.
 * Caches successful responses for a configurable duration (defaulting to 10 minutes).
 */
export class WeatherService {

    /**
     * Constructs a WeatherService instance with the specified provider and cache.
     * If no cache is provided, a new NodeCache instance with a default TTL of 600 seconds is created.
     * @param {WeatherStrategy} provider 
     * @param {NodeCache} cache 
     */
    constructor(provider, cache = new NodeCache({ stdTTL: 600 })) {
        this.provider = provider;
        this.cache = cache;
    }

    /**
     * Fetches weather data for a given city, first checking the cache and then falling back to the provider if necessary.
     * @param {string} city - The name of the city for which to fetch weather data.
     * @param {number} days - The number of days of forecast data to retrieve.
     * @returns {Promise<Object>} A promise resolving to an object containing the source of the data ('cache' or 'provider') and the weather data itself.
     */
    async fetchWeather(city, days = 1) {
        const cacheKey = `weather:${city.toLowerCase().trim()}:${days}`;

        // 1. Lookup in node-cache
        const cachedData = this.cache.get(cacheKey);
        if (cachedData) {
            return { source: 'cache', data: cachedData };
        }
        // 2. Fetch from active provider strategy
        const freshData = await this.provider.getWeather(city, days);

        // 3. Store only successful responses in cache
        this.cache.set(cacheKey, freshData);

        return { source: 'provider', data: freshData };
    }
}