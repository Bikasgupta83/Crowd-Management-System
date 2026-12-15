# API Documentation – Crowd Management System

This document contains the API endpoints tested and verified for the Crowd Management System using the Kloudspot development API.

## Base URL

```text
https://hiring-dev.internal.kloudspot.com
```

## Authentication

The API uses JWT (JSON Web Token) authentication.

### 1. User Login

**Endpoint:** `POST /api/auth/login`

**Description:** Authenticates a user and returns a JWT token for accessing protected API endpoints.

**Request Body:**

```json
{
  "email": "test@test.com",
  "password": "1234567890"
}
```

**Successful Response – `200 OK`:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJ0ZXN0QHRlc3QuY29tIiwibmFtZSI6IlRlc3QgQWNjb3VudCIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk3MjY1Mzg1LCJleHAiOjE3OTcyNjg5ODV9.DxKqr7_sa_ntXPwuouD5YitVQsOm7bQrQpAE7I2YMJU"
}
```

**Authentication Header:**

Use the returned token in the Authorization header for protected requests.

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwiZW1haWwiOiJ0ZXN0QHRlc3QuY29tIiwibmFtZSI6IlRlc3QgQWNjb3VudCIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk3MjY1Mzg1LCJleHAiOjE3OTcyNjg5ODV9.DxKqr7_sa_ntXPwuouD5YitVQsOm7bQrQpAE7I2YMJU
```

---

## Sites API

### 2. Get All Sites

**Endpoint:** `GET /api/sites`

**Description:** Retrieves all available sites along with their locations, time zones, and associated zones.

**Successful Response – `200 OK`:**

```json
[
  {
    "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
    "name": "Dubai Mall",
    "city": "Dubai",
    "country": "UAE",
    "timezone": "Asia/Dubai",
    "zones": [
      {
        "zoneId": "788ab32d-bc8f-4071-9dbc-0bf44ecdb6b1",
        "name": "Dubai Mall HIGH Zone",
        "securityLevel": "high"
      },
      {
        "zoneId": "2201d536-2b05-4e47-a971-aba2129a3bbf",
        "name": "Dubai Mall MEDIUM Zone",
        "securityLevel": "medium"
      },
      {
        "zoneId": "f100dd38-90f3-4e3e-a9f5-a3e40911c99c",
        "name": "Dubai Mall LOW Zone",
        "securityLevel": "low"
      }
    ]
  },
  {
    "siteId": "d72e36d3-ca6c-4051-8b16-170d220d8df9",
    "name": "San Francisco International Airport",
    "city": "San Francisco",
    "country": "USA",
    "timezone": "America/Los_Angeles",
    "zones": [
      {
        "zoneId": "d08ffcea-6a2b-4097-99f7-a136b5d61708",
        "name": "San Francisco International Airport HIGH Zone",
        "securityLevel": "high"
      },
      {
        "zoneId": "935e619c-516f-43b8-9657-4f00db8e2f90",
        "name": "San Francisco International Airport MEDIUM Zone",
        "securityLevel": "medium"
      },
      {
        "zoneId": "4cf11c50-acad-4d6f-a6b4-25ea46e85850",
        "name": "San Francisco International Airport LOW Zone",
        "securityLevel": "low"
      }
    ]
  },
  {
    "siteId": "d29c089c-718d-4678-993b-dc264d3b06a2",
    "name": "Phoenix Marketcity Bengaluru",
    "city": "Bengaluru",
    "country": "India",
    "timezone": "Asia/Kolkata",
    "zones": [
      {
        "zoneId": "7a7e849d-2de4-40df-9471-00e758964547",
        "name": "Phoenix Marketcity Bengaluru HIGH Zone",
        "securityLevel": "high"
      },
      {
        "zoneId": "ee016dac-8686-41d5-9c85-75d9f64942ef",
        "name": "Phoenix Marketcity Bengaluru MEDIUM Zone",
        "securityLevel": "medium"
      },
      {
        "zoneId": "9248713a-6c22-4074-85ee-f5f0bff0f888",
        "name": "Phoenix Marketcity Bengaluru LOW Zone",
        "securityLevel": "low"
      }
    ]
  },
  {
    "siteId": "b0fa4e2a-2159-42e7-b97b-2a9d481158f6",
    "name": "Tokyo Station",
    "city": "Tokyo",
    "country": "Japan",
    "timezone": "Asia/Tokyo",
    "zones": [
      {
        "zoneId": "ad39628e-56d0-4c24-8e1e-598efafce4fb",
        "name": "Tokyo Station HIGH Zone",
        "securityLevel": "high"
      },
      {
        "zoneId": "b4ce3e73-bb5f-41c9-a4ee-5b325f71c602",
        "name": "Tokyo Station MEDIUM Zone",
        "securityLevel": "medium"
      },
      {
        "zoneId": "7228fb65-5a15-4e99-bc00-892affe2c204",
        "name": "Tokyo Station LOW Zone",
        "securityLevel": "low"
      }
    ]
  },
  {
    "siteId": "a25fcaa4-583a-481f-b45a-7c53f4b09245",
    "name": "Marina Bay Sands",
    "city": "Singapore",
    "country": "Singapore",
    "timezone": "Asia/Singapore",
    "zones": [
      {
        "zoneId": "00f72b92-6a4f-4a62-b505-e45338be1d95",
        "name": "Marina Bay Sands HIGH Zone",
        "securityLevel": "high"
      },
      {
        "zoneId": "0d758c5e-eb13-4169-92dd-f17941a16734",
        "name": "Marina Bay Sands MEDIUM Zone",
        "securityLevel": "medium"
      },
      {
        "zoneId": "2bc4d33d-ecec-4014-b16e-74ff42f3b122",
        "name": "Marina Bay Sands LOW Zone",
        "securityLevel": "low"
      }
    ]
  }
]
```

### 3. Get Site By ID

**Endpoint:** `GET /api/sites/{id}`

**Description:** Retrieves the details of a specific site using its unique site ID.

**Example Request:**

```http
GET /api/sites/d72e36d3-ca6c-4051-8b16-170d220d8df9
```

**Successful Response – `200 OK`:**

```json
{
  "siteId": "d72e36d3-ca6c-4051-8b16-170d220d8df9",
  "name": "San Francisco International Airport",
  "city": "San Francisco",
  "country": "USA",
  "timezone": "America/Los_Angeles",
  "zones": [
    {
      "zoneId": "d08ffcea-6a2b-4097-99f7-a136b5d61708",
      "name": "San Francisco International Airport HIGH Zone",
      "securityLevel": "high"
    },
    {
      "zoneId": "935e619c-516f-43b8-9657-4f00db8e2f90",
      "name": "San Francisco International Airport MEDIUM Zone",
      "securityLevel": "medium"
    },
    {
      "zoneId": "4cf11c50-acad-4d6f-a6b4-25ea46e85850",
      "name": "San Francisco International Airport LOW Zone",
      "securityLevel": "low"
    }
  ]
}
```

---

## Analytics API

All analytics endpoints use `POST` requests and accept a site ID and UTC time range.

**Common Request Fields:**

| Field | Type | Description |
|---|---|---|
| `siteId` | String | Unique identifier of the site |
| `fromUtc` | Number | Start timestamp in UTC milliseconds |
| `toUtc` | Number | End timestamp in UTC milliseconds |

> **Note:** Timestamps must be provided in Unix epoch milliseconds. The API returns aggregated analytics for the requested time range.

### 4. Get Footfall Analytics

**Endpoint:** `POST /api/analytics/footfall`

**Description:** Returns the total number of entry events recorded for a selected site during the specified time range. Footfall represents entry events, not unique visitors.

**Request Body:**

```json
{
  "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
  "fromUtc": 1,
  "toUtc": 1800000000000
}
```

**Successful Response – `200 OK`:**

```json
{
  "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
  "fromUtc": 1,
  "toUtc": 1800000000000,
  "footfall": 110927
}
```

### 5. Get Average Dwell Time

**Endpoint:** `POST /api/analytics/dwell`

**Description:** Returns the average dwell time in minutes and the number of dwell records for a selected site.

**Request Body:**

```json
{
  "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
  "fromUtc": 1,
  "toUtc": 1800000000000
}
```

**Successful Response – `200 OK`:**

```json
{
  "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
  "fromUtc": 1,
  "toUtc": 1800000000000,
  "avgDwellMinutes": 22.22,
  "dwellRecords": 110512
}
```

### 6. Get Occupancy Analytics

**Endpoint:** `POST /api/analytics/occupancy`

**Description:** Returns hourly average occupancy data for the selected site and time range. The response includes UTC timestamps, local timestamps, and average occupancy values.

**Request Body:**

```json
{
  "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
  "fromUtc": 1,
  "toUtc": 1800000000000
}
```

**Successful Response – `200 OK`:**

```json
{
  "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
  "fromUtc": 1,
  "toUtc": 1800000000000,
  "timezone": "Asia/Dubai",
  "buckets": [
    {
      "utc": 0,
      "local": "01/01/1970 04:00:00",
      "avg": 0
    },
    {
      "utc": 3600000,
      "local": "01/01/1970 05:00:00",
      "avg": 0
    },
    {
      "utc": 7200000,
      "local": "01/01/1970 06:00:00",
      "avg": 0
    }
  ]
}
```

**Response Fields:**

| Field | Description |
|---|---|
| `timezone` | Time zone of the selected site |
| `buckets` | Array of hourly occupancy data |
| `buckets[].utc` | UTC timestamp in milliseconds |
| `buckets[].local` | Site-local date and time |
| `buckets[].avg` | Average occupancy for that bucket |

### 7. Get Gender Demographics

**Endpoint:** `POST /api/analytics/demographics`

**Description:** Returns hourly gender demographic data for the selected site and time range.

**Request Body:**

```json
{
  "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
  "fromUtc": 1,
  "toUtc": 1800000000000
}
```

**Successful Response – `200 OK`:**

```json
{
  "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
  "fromUtc": 1,
  "toUtc": 1800000000000,
  "timezone": "Asia/Dubai",
  "buckets": [
    {
      "utc": 0,
      "local": "01/01/1970 04:00:00",
      "male": 0,
      "female": 0
    },
    {
      "utc": 3600000,
      "local": "01/01/1970 05:00:00",
      "male": 0,
      "female": 0
    },
    {
      "utc": 7200000,
      "local": "01/01/1970 06:00:00",
      "male": 0,
      "female": 0
    }
  ]
}
```

**Response Fields:**

| Field | Description |
|---|---|
| `timezone` | Time zone of the selected site |
| `buckets` | Array of hourly demographic data |
| `buckets[].utc` | UTC timestamp in milliseconds |
| `buckets[].local` | Site-local date and time |
| `buckets[].male` | Male demographic count |
| `buckets[].female` | Female demographic count |

### 8. Get Entry and Exit Records

**Endpoint:** `POST /api/analytics/entry-exit`

**Description:** Retrieves paginated crowd entry and exit records for a selected site and time range.

**Request Body:**

```json
{
  "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
  "fromUtc": 1,
  "toUtc": 1800000000000,
  "pageSize": 50,
  "pageNumber": 1
}
```

**Successful Response – `200 OK`:**

```json
{
  "siteId": "8bd0d580-fdac-44a4-a6e4-367253099c4e",
  "fromUtc": 1,
  "toUtc": 1800000000000,
  "pageSize": 50,
  "pageNumber": 1,
  "totalRecords": 110633,
  "totalPages": 2213,
  "records": [
    {
      "personId": "caca8361-2580-45e7-8aea-3d0a4195d8ea",
      "personName": "Rosa Cronin",
      "gender": "male",
      "zoneId": "2201d536-2b05-4e47-a971-aba2129a3bbf",
      "zoneName": "Dubai Mall MEDIUM Zone",
      "severity": "medium",
      "entryUtc": 1793388964740,
      "entryLocal": "30/10/2026 19:36:04",
      "exitUtc": null,
      "exitLocal": null,
      "dwellMinutes": null
    },
    {
      "personId": "91dedbf5-130c-4932-ab11-8380d9bf1037",
      "personName": "Dixie Okuneva",
      "gender": "male",
      "zoneId": "788ab32d-bc8f-4071-9dbc-0bf44ecdb6b1",
      "zoneName": "Dubai Mall HIGH Zone",
      "severity": "high",
      "entryUtc": 1793388950719,
      "entryLocal": "30/10/2026 19:35:50",
      "exitUtc": null,
      "exitLocal": null,
      "dwellMinutes": null
    }
  ]
}
```

**Response Fields:**

| Field | Description |
|---|---|
| `totalRecords` | Total number of matching records |
| `totalPages` | Total number of available pages |
| `pageNumber` | Current page number |
| `pageSize` | Number of records per page |
| `records` | Array of entry and exit records |
| `personId` | Unique person identifier |
| `personName` | Person's display name |
| `gender` | Gender value returned by the API |
| `zoneId` | Unique zone identifier |
| `zoneName` | Name of the associated zone |
| `severity` | Zone severity level |
| `entryUtc` | Entry timestamp in UTC milliseconds |
| `entryLocal` | Entry time in the site's local time |
| `exitUtc` | Exit timestamp in UTC milliseconds; can be `null` |
| `exitLocal` | Local exit time; can be `null` |
| `dwellMinutes` | Dwell duration in minutes; can be `null` |
