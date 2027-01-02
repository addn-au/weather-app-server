
# Weather API Server

A lightweight, provider-agnostic Node.js and Fastify microservice that proxies weather forecasts from configurable 3rd-party weather APIs, normalizes responses into a unified schema, and caches results in memory to minimize external API calls and latency.

---

## Tech Stack & Architecture

* **Runtime:** Node.js (ES Modules / `"type": "module"`)
* **Web Framework:** Fastify v5
* **Caching:** `node-cache` (in-memory TTL caching)
* **Design Patterns:**
  * **Strategy Pattern:** `WeatherStrategy` defines a standard contract (`getWeather`), allowing interchangeable weather providers without altering routes or caching logic.
  * **Factory Pattern:** `WeatherProviderFactory` instantiates the active weather strategy based on environment configuration.
  * **Dependency Injection:** `buildApp({ weatherService })` decouples HTTP routing from service and provider instances for clean testing and flexible hosting.
* **Testing Framework:** Vitest v5 (`app.inject` route testing, unit tests, and integration tests)

---

## Project Structure

```text
server/
├── src/
│   ├── errors/
│   │   └── WeatherApiError.js         # Standardized HTTP & upstream provider error class
│   ├── providers/
│   │   ├── WeatherProviderFactory.js  # Instantiates the configured weather provider strategy
│   │   ├── WeatherStrategy.js         # Base strategy contract for weather providers
│   │   └── <ProviderName>Provider.js  # Concrete 3rd-party weather API adapters
│   ├── routes/
│   │   └── v1/
│   │       └── weather.js             # Versioned v1 Fastify weather route plugin
│   ├── services/
│   │   └── WeatherService.js          # Cache lookup, TTL management, and provider orchestration
│   ├── tests/
│   │   ├── unit/                      # Isolated unit tests (app, routes, services, providers)
│   │   └── integration/               # End-to-end integration tests with Fastify & node-cache
│   ├── app.js                         # Fastify app factory (buildApp) and route prefix mounting
│   └── server.js                      # Local HTTP server entry point (app.listen)
├── CHANGELOG.md                       # Release history and semantic version notes
├── package.json
└── .env.example                       # Environment variable template
```

---

## Prerequisites

* **Node.js:** v20.0.0 or higher (required for native `fetch` and `AbortSignal.timeout`)
* **npm:** v10.0.0 or higher
* **Weather Provider API Key:** An API key for your chosen upstream weather provider (if required by that provider)

---

## Installation & Local Setup

1. **Navigate to the `server` directory:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the `server/` directory (or export variables in your shell):
   ```env
   PORT=3000
   WEATHER_PROVIDER=visualcrossing
   VISUAL_CROSSING_API_KEY=your_provider_api_key_here
   CACHE_TTL_SECONDS=600
   ```

4. **Start the server:**
   * **Production mode:**
     ```bash
     npm start
     ```
   * **Development mode (with auto-reload):**
     ```bash
     npm run dev
     ```

The server will start on `http://0.0.0.0:3000` (or the configured `PORT`).

---

## Extending with a New Weather Provider

To add support for another 3rd-party weather API:

1. Create a new class in `src/providers/` extending `WeatherStrategy`.
2. Implement `getWeather(city, days)`, mapping upstream errors to `WeatherApiError` and normalizing the response to the standard schema below.
3. Register the new provider key in `WeatherProviderFactory.js`.

---

## API Reference

### `GET /api/v1/weather/:city`

Retrieves normalized current weather conditions and a multi-day metric forecast for a location specified by **city name** or a **`"lat,lon"` coordinate string**.

*(Note: A temporary backward-compatible alias at `GET /api/weather/:city` is currently active during client migration.)*

#### Path & Query Parameters

| Parameter | Location | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `city` | Path | `string` | Yes | — | URL-encoded city name (e.g., `Melbourne`, `London,UK`) or geographic coordinates formatted as `"lat,lon"` (e.g., `-37.8136,144.9631`). |
| `days` | Query | `number` | No | `1` | Number of forecast days to return (integer between `1` and `15`). |

#### Example Requests

```bash
# By city name (default 1-day forecast)
curl "http://localhost:3000/api/v1/weather/Melbourne"

# By geographic coordinates with a 7-day forecast
curl "http://localhost:3000/api/v1/weather/-37.8136,144.9631?days=7"
```

#### Normalized Success Response (`200 OK`)

```json
{
  "source": "provider",
  "data": {
    "city": "Melbourne, VIC, Australia",
    "timezone": "Australia/Melbourne",
    "temperature": 21.5,
    "conditions": "Partially cloudy",
    "humidity": 52,
    "precipProb": 10,
    "windSpeed": 14.8,
    "uvIndex": 6,
    "forecast": [
      {
        "date": "2027-01-02",
        "tempMax": 24.0,
        "tempMin": 13.5,
        "temperature": 19.2,
        "conditions": "Partially cloudy",
        "humidity": 54,
        "precipProb": 10,
        "windSpeed": 15.0,
        "uvIndex": 7
      }
    ],
    "provider": "<active-provider-name>"
  }
}
```
*Note: `source` returns `"provider"` on a cache miss and `"cache"` when served from `node-cache`.*

#### Error Responses

| Status Code | Error Code | Cause |
| :--- | :--- | :--- |
| `400` | `BAD_REQUEST` | Blank `city` parameter, or `days` is not an integer between `1` and `15`. |
| `401` | `UNAUTHORIZED` | Invalid or missing upstream provider API key. |
| `404` | `NOT_FOUND` | Requested location or upstream endpoint was not found. |
| `429` | `TOO_MANY_REQUESTS` | Upstream provider API rate limit exceeded. |
| `500` | `INTERNAL_SERVER_ERROR` | Unexpected internal server error. |
| `502` | `BAD_GATEWAY` | Network failure communicating with the upstream provider. |
| `504` | `GATEWAY_TIMEOUT` | Upstream request exceeded the configured timeout limit. |

---

## Versioning & Releases

This project follows [Semantic Versioning](https://semver.org) (`SemVer`) for codebase releases alongside URL path versioning (`/api/v1/...`) for HTTP endpoints. See [CHANGELOG.md](./CHANGELOG.md) for release history.

---

## Running Tests

The test suite uses **Vitest** to run unit tests (factories, provider adapters, caching service, route handlers) and end-to-end integration tests via Fastify's `app.inject()`.

```bash
# Run all tests once (CI mode)
npm run test:run

# Run tests in interactive watch mode
npm test
```

---

## Deployment Architecture Notes

* **Stateless App Factory:** `src/app.js` exports `buildApp({ weatherService })` without calling `app.listen()`. This allows Fastify routes to be tested cleanly via `app.inject()` or wrapped in a serverless handler (e.g., Vercel Functions) while `src/server.js` handles traditional port binding (`0.0.0.0`) for local development or container hosting.
* **Custom Fetch Injection:** Provider adapters accept an optional `fetchFn` constructor argument (defaulting to `globalThis.fetch`), enabling deterministic unit and integration testing without external network calls.