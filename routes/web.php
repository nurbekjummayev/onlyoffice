<?php

use App\Http\Controllers\Api\SigningController;
use App\Http\Controllers\DocumentViewController;
use App\Http\Controllers\OnlyOfficeController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect('/admin');
});

// Public document signing page (React SPA)
Route::get('/hujjat', [DocumentViewController::class, 'show'])->name('document.show');
Route::get('/hujjat/expired', [DocumentViewController::class, 'show'])->name('document.expired');
Route::get('/hujjat/completed', [DocumentViewController::class, 'show'])->name('document.completed');
Route::get('/hujjat/data', [DocumentViewController::class, 'getData'])->name('document.data');
Route::get('/documents/{document}/download', [DocumentViewController::class, 'download'])->name('document.download');

// ONLYOFFICE routes
Route::middleware(['auth'])->prefix('admin/onlyoffice')->group(function () {
    Route::get('/config/{document}', [OnlyOfficeController::class, 'getConfig'])->name('onlyoffice.config');
});
Route::post('/api/onlyoffice/callback/{document}', [OnlyOfficeController::class, 'callback'])->name('onlyoffice.callback');

// API routes for E-imzo integration
Route::prefix('api')->group(function () {
    Route::get('/eimzo/challenge', [SigningController::class, 'getChallenge'])->name('api.eimzo.challenge');
    Route::get('/eimzo/api-keys', [SigningController::class, 'getApiKeys'])->name('api.eimzo.api-keys');
    Route::post('/documents/sign', [SigningController::class, 'signDocument'])->name('api.documents.sign');
    Route::get('/documents/{document}/status', [SigningController::class, 'getDocumentStatus'])->name('api.documents.status');
});
