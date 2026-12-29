import { VisualCrossingProvider } from './VisualCrossingProvider.js';
import { MockWeatherProvider } from './MockWeatherProvider.js';

/**
 * Factory class for creating weather provider instances based on a specified provider name.
 * Provides a static method to instantiate different weather providers using a passed argument
 * or environment variables.
 */
export class WeatherProviderFactory {
  /**
   * Creates and returns a weather provider instance based on the specified provider name.
   *
   * @param {string} [providerName=process.env.WEATHER_PROVIDER] - The name of the weather provider (e.g., 'visualcrossing', 'mock').
   * @param {Object} [options={}] - Optional configuration settings for the provider.
   * @param {string} [options.apiKey] - The API key for the provider (falls back to environment variables if omitted).
   * @param {typeof fetch} [options.fetchFn] - Custom fetch function for making HTTP requests.
   * @returns {WeatherStrategy} An instance of the requested weather provider.
   * @throws {Error} Throws an error if the provider name is missing or unsupported.
   */
  static createProvider(providerName = process.env.WEATHER_PROVIDER, options = {}) {
    switch (providerName?.toLowerCase()) {
      case 'visualcrossing':
        return new VisualCrossingProvider(
          options.apiKey || process.env.VISUAL_CROSSING_API_KEY,
          options.fetchFn
        );
      case 'mock':
        return new MockWeatherProvider();
      default:
        throw new Error(`Unsupported weather provider: "${providerName}"`);
    }
  }
}