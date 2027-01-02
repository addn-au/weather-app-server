# Changelog

## - 2027-01-02

### Added
- Versioned `GET /api/v1/weather/:city` endpoint supporting city names and `"lat,lon"` coordinate strings with 1–15 day forecasts.
- Temporary backward-compatible `GET /api/weather/:city` legacy alias sharing the v1 route handler and cache.
- In-memory TTL caching via `node-cache` segmented by location and forecast day count.
- Strategy and Factory pattern architecture (`WeatherProviderFactory`, `VisualCrossingProvider`, and mock provider).
- Comprehensive Vitest unit and integration test suites with GitHub Actions CI.
