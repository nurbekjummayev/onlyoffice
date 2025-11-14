<?php

return [
    /*
    |--------------------------------------------------------------------------
    | E-IMZO Server URL
    |--------------------------------------------------------------------------
    |
    | The URL of your E-IMZO server installation.
    | Example: http://localhost:8080 or https://eimzo.example.com
    |
    */
    'server_url' => env('EIMZO_SERVER_URL', 'http://localhost:8080'),

    /*
    |--------------------------------------------------------------------------
    | E-IMZO API Keys
    |--------------------------------------------------------------------------
    |
    | API keys for E-IMZO client initialization.
    | These keys are domain-specific.
    |
    */
    'api_keys' => env('EIMZO_API_KEYS', ''),

    /*
    |--------------------------------------------------------------------------
    | Backend Token
    |--------------------------------------------------------------------------
    |
    | Authentication token for backend API calls.
    | Used to authenticate requests to /backend endpoints.
    |
    */
    'backend_token' => env('EIMZO_BACKEND_TOKEN', ''),

    /*
    |--------------------------------------------------------------------------
    | Challenge Timeout
    |--------------------------------------------------------------------------
    |
    | Timeout for authentication challenges in seconds.
    |
    */
    'challenge_timeout' => 300, // 5 minutes
];
