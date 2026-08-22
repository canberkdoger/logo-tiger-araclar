/**
 * AuthGuide kod ornekleri (sabit metinler)
 */

/** Token istegi govdesi (x-www-form-urlencoded) */
export const TOKEN_REQUEST_BODY = `grant_type=password&username={{kullanici_adi}}&firmno={{firma_no}}&password={{sifre}}`;

/** cURL ile token alma ornegi */
export const CURL_EXAMPLE = `curl -X POST "https://{{sunucu}}/api/v1/token" \\
  -H "Content-Type: application/x-www-form-urlencoded" \\
  -d "grant_type=password&username=ADMIN&firmno=1&password=1234"`;

/** Token yaniti ornegi (JSON) */
export const RESPONSE_EXAMPLE = `{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 3600
}`;

/** Authorization header ornegi */
export const AUTH_HEADER_EXAMPLE = `Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`;

/** Token alma + API istegi tam JavaScript ornegi */
export const FULL_EXAMPLE = `// 1. Token Al
const tokenResponse = await fetch('https://sunucu/api/v1/token', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded'
  },
  body: 'grant_type=password&username=ADMIN&firmno=1&password=1234'
});

const { access_token } = await tokenResponse.json();

// 2. API İsteği Yap
const response = await fetch('https://sunucu/api/v1/items', {
  method: 'GET',
  headers: {
    'Authorization': \`Bearer \${access_token}\`,
    'Content-Type': 'application/json'
  }
});

const data = await response.json();`;
