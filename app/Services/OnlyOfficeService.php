<?php

namespace App\Services;

use Firebase\JWT\JWT;

class OnlyOfficeService
{
    protected string $documentServerUrl;
    protected string $jwtSecret;
    protected bool $jwtEnabled;

    public function __construct()
    {
        $this->documentServerUrl = config('onlyoffice.document_server_url');
        $this->jwtSecret = config('onlyoffice.jwt_secret');
        $this->jwtEnabled = config('onlyoffice.jwt_enabled');
    }

    /**
     * Get document type from extension
     */
    public function getDocumentType(string $extension): string
    {
        $extension = strtolower($extension);

        foreach (config('onlyoffice.document_types') as $type => $extensions) {
            if (in_array($extension, $extensions)) {
                return $type;
            }
        }

        return 'word'; // default
    }

    /**
     * Generate JWT token for document config
     */
    public function generateToken(array $payload): string
    {
        if (!$this->jwtEnabled) {
            return '';
        }

        // ONLYOFFICE expects specific payload structure
        $now = time();
        $tokenPayload = [
            'payload' => $payload,
            'iat' => $now,
            'exp' => $now + 3600, // 1 hour expiration
        ];

        return JWT::encode($tokenPayload, $this->jwtSecret, 'HS256');
    }

    /**
     * Generate ONLYOFFICE editor config
     */
    public function generateConfig(
        string $documentKey,
        string $documentTitle,
        string $documentUrl,
        string $documentType = 'word',
        string $editorMode = 'edit',
        ?array $user = null,
        ?string $callbackUrl = null
    ): array {
        $config = [
            'document' => [
                'fileType' => $documentType === 'word' ? 'docx' : 'xlsx',
                'key' => $documentKey,
                'title' => $documentTitle,
                'url' => $documentUrl,
                'permissions' => [
                    'edit' => $editorMode === 'edit',
                    'print' => true,
                    'download' => true,
                    'review' => true,
                ],
            ],
            'documentType' => $documentType,
            'editorConfig' => [
                'mode' => $editorMode,
                'lang' => 'uz',
                'customization' => [
                    'autosave' => true,
                    'comments' => true,
                    'compactToolbar' => false,
                    'forcesave' => true,
                ],
            ],
        ];

        if ($user) {
            $config['editorConfig']['user'] = [
                'id' => (string)($user['id'] ?? 'user-' . uniqid()),
                'name' => $user['name'] ?? 'User',
            ];
        }

        if ($callbackUrl) {
            $config['editorConfig']['callbackUrl'] = $callbackUrl;
        }

        // Generate JWT token if enabled
        if ($this->jwtEnabled) {
            // ONLYOFFICE expects the payload to have the entire config
            $payload = $config;
            $config['token'] = $this->generateToken($payload);
        }

        return $config;
    }

    /**
     * Get ONLYOFFICE Document Server URL
     */
    public function getDocumentServerUrl(): string
    {
        return $this->documentServerUrl;
    }

    /**
     * Get callback URL for document save
     */
    public function generateCallbackUrl(string $documentId): string
    {
        return url("/api/onlyoffice/callback/{$documentId}");
    }
}
