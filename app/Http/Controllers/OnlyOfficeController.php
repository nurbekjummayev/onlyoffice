<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Services\OnlyOfficeService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class OnlyOfficeController extends Controller
{
    public function __construct(
        protected OnlyOfficeService $onlyOfficeService
    ) {}

    /**
     * Get ONLYOFFICE editor config for document
     */
    public function getConfig(Document $document)
    {
        // Ensure document content file exists
        if (!$document->content_path || !Storage::exists($document->content_path)) {
            // Create initial document file
            $filename = 'documents/' . $document->id . '.docx';
            Storage::put($filename, $this->createInitialDocument($document));
            $document->update(['content_path' => $filename]);
        }

        $callbackUrl = $this->onlyOfficeService->generateCallbackUrl($document->id);

        $config = $this->onlyOfficeService->generateConfig(
            documentKey: 'document-' . $document->id . '-' . time(),
            documentTitle: $document->title . '.docx',
            documentUrl: url(Storage::url($document->content_path)),
            documentType: 'word',
            editorMode: 'edit',
            user: [
                'id' => auth()->id(),
                'name' => auth()->user()->name,
            ],
            callbackUrl: $callbackUrl
        );

        \Log::info('ONLYOFFICE Config Generated', [
            'document_id' => $document->id,
            'has_token' => isset($config['token']),
            'config' => $config
        ]);

        return response()->json($config);
    }

    /**
     * Handle ONLYOFFICE callback (when document is saved)
     */
    public function callback(Request $request, Document $document)
    {
        $status = $request->input('status');
        
        // Status codes:
        // 1 = Document is being edited
        // 2 = Document is ready for saving
        // 3 = Document saving error
        // 4 = Document closed with no changes
        // 6 = Document is being edited, but the current document state is saved
        // 7 = Error has occurred while force saving the document

        if ($status == 2 || $status == 6) {
            // Download the edited document from ONLYOFFICE
            $downloadUrl = $request->input('url');
            
            if ($downloadUrl) {
                $fileContent = file_get_contents($downloadUrl);
                Storage::put($document->content_path, $fileContent);
                
                // Update document content field (extract text if needed)
                // You can add text extraction logic here if needed
            }
        }

        return response()->json(['error' => 0]);
    }

    /**
     * Create initial DOCX document
     */
    protected function createInitialDocument(Document $document): string
    {
        // Create a simple DOCX file
        // For a full DOCX, you'd need a library like PHPWord
        // This is a minimal example
        
        $content = $document->content ?? '';
        
        // For now, just return plain text
        // TODO: Generate proper DOCX format
        return $content;
    }
}
