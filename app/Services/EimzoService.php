<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class EimzoService
{
    protected string $serverUrl;
    protected string $backendToken;

    public function __construct()
    {
        $this->serverUrl = rtrim(config('eimzo.server_url'), '/');
        $this->backendToken = config('eimzo.backend_token');
    }

    /**
     * Generate challenge for authentication
     */
    public function generateChallenge(): array
    {
        try {
            $response = Http::get("{$this->serverUrl}/frontend/challenge");

            if ($response->successful()) {
                $data = $response->json();

                // Cache challenge
                if (isset($data['challenge'])) {
                    Cache::put(
                        'eimzo_challenge_' . $data['challenge'],
                        true,
                        config('eimzo.challenge_timeout')
                    );
                }

                return [
                    'success' => true,
                    'data' => $data,
                ];
            }

            return [
                'success' => false,
                'message' => 'Failed to generate challenge',
            ];
        } catch (\Exception $e) {
            Log::error('E-imzo challenge generation failed: ' . $e->getMessage());

            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    /**
     * Verify authentication with PKCS#7
     */
    public function verifyAuth(string $pkcs7): array
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->backendToken,
            ])->post("{$this->serverUrl}/backend/auth", [
                'pkcs7' => $pkcs7,
            ]);

            if ($response->successful()) {
                $data = $response->json();

                return [
                    'success' => true,
                    'data' => $data,
                    'user_info' => $this->extractUserInfo($data),
                ];
            }

            return [
                'success' => false,
                'message' => 'Authentication verification failed',
                'response' => $response->json(),
            ];
        } catch (\Exception $e) {
            Log::error('E-imzo auth verification failed: ' . $e->getMessage());

            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    /**
     * Attach timestamp to PKCS#7
     */
    public function attachTimestamp(string $pkcs7): array
    {
        try {
            $response = Http::post("{$this->serverUrl}/frontend/timestamp/pkcs7", [
                'pkcs7' => $pkcs7,
            ]);

            if ($response->successful()) {
                return [
                    'success' => true,
                    'data' => $response->json(),
                ];
            }

            return [
                'success' => false,
                'message' => 'Failed to attach timestamp',
            ];
        } catch (\Exception $e) {
            Log::error('E-imzo timestamp attachment failed: ' . $e->getMessage());

            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    /**
     * Verify PKCS#7 signature with document data
     */
    public function verifySignature(string $pkcs7, ?string $documentData = null): array
    {
        try {
            // Determine endpoint based on document data presence
            $endpoint = $documentData
                ? '/backend/pkcs7/verify/detached'
                : '/backend/pkcs7/verify/attached';

            $payload = ['pkcs7' => $pkcs7];

            // Add document data for detached signature
            if ($documentData) {
                $payload['data64'] = base64_encode($documentData);
            }

            $response = Http::timeout(30)->withHeaders([
                'Authorization' => 'Bearer ' . $this->backendToken,
            ])->post("{$this->serverUrl}{$endpoint}", $payload);

            if ($response->successful()) {
                $data = $response->json();

                return [
                    'success' => isset($data['status']) && $data['status'] === 1,
                    'data' => $data,
                    'signer_info' => $this->extractSignerInfo($data),
                ];
            }

            return [
                'success' => false,
                'message' => 'Signature verification failed',
                'response' => $response->json(),
            ];
        } catch (\Exception $e) {
            Log::error('E-imzo signature verification failed: ' . $e->getMessage());

            return [
                'success' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    /**
     * Extract user info from authentication response
     */
    protected function extractUserInfo(array $data): array
    {
        return [
            'pinfl' => $data['inn'] ?? null,
            'tin' => $data['tin'] ?? null,
            'full_name' => $data['name'] ?? null,
            'organization' => $data['organization'] ?? null,
            'serial_number' => $data['serialNumber'] ?? null,
            'valid_from' => $data['validFrom'] ?? null,
            'valid_to' => $data['validTo'] ?? null,
        ];
    }

    /**
     * Extract signer info from verification response
     */
    protected function extractSignerInfo(array $data): array
    {
        $signers = [];

        if (isset($data['signers']) && is_array($data['signers'])) {
            foreach ($data['signers'] as $signer) {
                $signers[] = [
                    'pinfl' => $signer['inn'] ?? null,
                    'tin' => $signer['tin'] ?? null,
                    'full_name' => $signer['name'] ?? null,
                    'organization' => $signer['organization'] ?? null,
                    'serial_number' => $signer['serialNumber'] ?? null,
                    'signed_at' => $signer['signingTime'] ?? null,
                ];
            }
        }

        return $signers;
    }

    /**
     * Get E-imzo API keys for frontend
     */
    public function getApiKeys(): string
    {
        return config('eimzo.api_keys');
    }
}
