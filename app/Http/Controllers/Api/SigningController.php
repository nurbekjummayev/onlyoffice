<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\Signer;
use App\Services\EimzoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class SigningController extends Controller
{
    protected EimzoService $eimzoService;

    public function __construct(EimzoService $eimzoService)
    {
        $this->eimzoService = $eimzoService;
    }

    /**
     * Get E-imzo challenge for authentication
     */
    public function getChallenge(): JsonResponse
    {
        $result = $this->eimzoService->generateChallenge();

        return response()->json($result);
    }

    /**
     * Get E-imzo API keys for frontend
     */
    public function getApiKeys(): JsonResponse
    {
        return response()->json([
            'api_keys' => $this->eimzoService->getApiKeys(),
        ]);
    }

    /**
     * Sign document with E-imzo
     */
    public function signDocument(Request $request): JsonResponse
    {
        $request->validate([
            'document_id' => 'required|exists:documents,id',
            'pkcs7' => 'required|string',
            'identifier' => 'required|string',
            'identifier_type' => 'required|in:pinfl,inn',
        ]);

        $document = Document::findOrFail($request->document_id);

        // Check if document is expired
        if ($document->isExpired()) {
            return response()->json([
                'success' => false,
                'message' => 'Hujjat imzolash muddati o\'tgan',
            ], 400);
        }

        // Check if signer is authorized
        $signer = $document->signers()
            ->where('identifier', $request->identifier)
            ->where('identifier_type', $request->identifier_type)
            ->where('status', 'pending')
            ->first();

        if (!$signer) {
            return response()->json([
                'success' => false,
                'message' => 'Siz bu hujjatni imzolash huquqiga ega emassiz yoki allaqachon imzolagansiz',
            ], 403);
        }

        // Get document content for verification
        $documentContent = $this->getDocumentContent($document);

        // Attach timestamp to signature
        $timestampResult = $this->eimzoService->attachTimestamp($request->pkcs7);

        if (!$timestampResult['success']) {
            return response()->json([
                'success' => false,
                'message' => 'Imzoga vaqt tamg\'asi qo\'shib bo\'lmadi',
            ], 400);
        }

        $pkcs7WithTimestamp = $timestampResult['data']['pkcs7'] ?? $request->pkcs7;

        // Verify signature with document content
        $verificationResult = $this->eimzoService->verifySignature($pkcs7WithTimestamp, $documentContent);

        if (!$verificationResult['success']) {
            Log::error('Signature verification failed', [
                'document_id' => $document->id,
                'signer_id' => $signer->id,
                'response' => $verificationResult,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Imzo tekshirilmadi',
                'details' => $verificationResult['message'] ?? 'Unknown error',
            ], 400);
        }

        // Update signer status
        $signer->update([
            'status' => 'signed',
            'signed_at' => now(),
            'signature_data' => $pkcs7WithTimestamp,
        ]);

        // Check if all signers have signed
        if ($document->isFullySigned()) {
            $document->update(['status' => 'completed']);
        } else {
            $document->update(['status' => 'pending']);
        }

        return response()->json([
            'success' => true,
            'message' => 'Hujjat muvaffaqiyatli imzolandi',
            'signer_info' => $verificationResult['signer_info'] ?? null,
        ]);
    }

    /**
     * Get document signing status
     */
    public function getDocumentStatus(Document $document): JsonResponse
    {
        $document->load('signers');

        $signers = $document->signers->map(function ($signer) {
            return [
                'id' => $signer->id,
                'identifier' => $signer->identifier,
                'identifier_type' => $signer->identifier_type,
                'status' => $signer->status,
                'signed_at' => $signer->signed_at?->format('d.m.Y H:i'),
            ];
        });

        return response()->json([
            'document' => [
                'id' => $document->id,
                'title' => $document->title,
                'status' => $document->status,
                'deadline' => $document->deadline->format('d.m.Y H:i'),
                'is_expired' => $document->isExpired(),
                'is_fully_signed' => $document->isFullySigned(),
            ],
            'signers' => $signers,
        ]);
    }

    /**
     * Get document content for signing
     */
    protected function getDocumentContent(Document $document): string
    {
        // Generate document content with metadata
        $content = "HUJJAT: {$document->title}\n";
        $content .= "ID: {$document->unique_id}\n";
        $content .= "MUDDAT: {$document->deadline->format('d.m.Y H:i')}\n";
        $content .= "\n";
        $content .= "IMZOLOVCHILAR:\n";

        foreach ($document->signers as $index => $signer) {
            $content .= ($index + 1) . ". " . strtoupper($signer->identifier_type) . ": {$signer->identifier}\n";
        }

        $content .= "\n";

        // Add custom content from database if exists
        if (!empty($document->content)) {
            $content .= "MAZMUN:\n{$document->content}\n";
        }

        return $content;
    }
}
