# Schema Validation API

This NestJS application provides an endpoint to validate structured data schemas using the @adobe/structured-data-validator library.

## Features

- Validate structured data schemas from URLs
- Validate provided schema objects
- Support for JSON-LD, Microdata, and RDFa formats
- Detailed validation results with errors and warnings

## Installation

```bash
npm install
```

## Running the Application

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

The application will be available at `http://localhost:3000`

## API Endpoints

### POST /validate-schema

Validates a structured data schema.

**Request Body:**
```json
{
  "url": "https://example.com",
  "schema": {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Example Organization"
  }
}
```

**Parameters:**
- `url` (required): The URL to validate
- `schema` (optional): Schema object to validate instead of extracting from URL

**Response:**
```json
{
  "isValid": true,
  "errors": [],
  "warnings": [],
  "schemaType": "json-ld",
  "extractedSchema": { ... }
}
```

## Testing

Use the provided `test-schema-validation.http` file to test the endpoint with various schema examples.

## Example Usage

### Validate a website's structured data:
```bash
curl -X POST http://localhost:3000/validate-schema \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

### Validate a specific schema object:
```bash
curl -X POST http://localhost:3000/validate-schema \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "schema": {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "Example Website",
      "url": "https://example.com"
    }
  }'
```
