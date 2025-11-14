<?php

namespace App\Http\Controllers;

use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;

class DocumentViewController extends Controller
{
    /**
     * Show document signing page (React SPA)
     */
    public function show(Request $request)
    {
        return view('app');
    }

    /**
     * Get document data via API
     */
    public function getData(Request $request)
    {
        $pin = $request->query('pin');
        $uniqueId = $request->query('id');

        if (!$pin || !$uniqueId) {
            return response()->json([
                'success' => false,
                'message' => 'Hujjat topilmadi',
            ], 404);
        }

        $document = Document::where('unique_id', $uniqueId)
            ->where('pin', $pin)
            ->with('signers')
            ->first();

        if (!$document) {
            return response()->json([
                'success' => false,
                'message' => 'Hujjat topilmadi',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'document' => [
                'id' => $document->id,
                'title' => $document->title,
                'content' => $document->content,
                'unique_id' => $document->unique_id,
                'deadline' => $document->deadline->format('d.m.Y H:i'),
                'status' => $document->status,
                'is_expired' => $document->isExpired(),
                'is_fully_signed' => $document->isFullySigned(),
                'signers' => $document->signers->map(function ($signer) {
                    return [
                        'id' => $signer->id,
                        'identifier' => $signer->identifier,
                        'identifier_type' => $signer->identifier_type,
                        'status' => $signer->status,
                        'signed_at' => $signer->signed_at?->format('d.m.Y H:i'),
                    ];
                }),
            ],
        ]);
    }

    /**
     * Download document for viewing
     */
    public function download(Document $document)
    {
        if (!$document->content_path) {
            abort(404, 'Hujjat fayli topilmadi');
        }

        $path = storage_path('app/' . $document->content_path);

        if (!file_exists($path)) {
            abort(404, 'Hujjat fayli topilmadi');
        }

        return response()->file($path, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'Content-Disposition' => 'inline; filename="' . $document->title . '.docx"',
        ]);
    }
}
