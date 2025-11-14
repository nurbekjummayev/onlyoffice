<?php

return [
    // ONLYOFFICE Document Server URL
    'document_server_url' => env('ONLYOFFICE_URL', 'http://192.168.20.28'),

    // JWT Secret for secure communication
    'jwt_secret' => env('ONLYOFFICE_JWT_SECRET', 'your-secret-key'),

    // Enable/disable JWT
    'jwt_enabled' => env('ONLYOFFICE_JWT_ENABLED', true),

    // JWT header name
    'jwt_header' => env('ONLYOFFICE_JWT_HEADER', 'Authorization'),

    // Allowed file extensions
    'allowed_extensions' => [
        'docx', 'doc', 'odt', 'txt', 'rtf',
        'xlsx', 'xls', 'ods', 'csv',
        'pptx', 'ppt', 'odp',
    ],

    // Document types mapping
    'document_types' => [
        'word' => ['docx', 'doc', 'odt', 'txt', 'rtf'],
        'cell' => ['xlsx', 'xls', 'ods', 'csv'],
        'slide' => ['pptx', 'ppt', 'odp'],
    ],
];
