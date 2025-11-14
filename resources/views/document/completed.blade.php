@extends('layouts.public')

@section('title', 'Imzolash yakunlangan')

@section('content')
<div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <div class="p-8 text-center">
            <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
                <svg class="h-10 w-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
            </div>

            <h2 class="text-2xl font-bold text-gray-900 mb-2">
                Hujjat to'liq imzolangan
            </h2>

            <p class="text-gray-600 mb-6">
                <span class="font-semibold">{{ $document->title }}</span> hujjati barcha imzolovchilar tomonidan imzolangan.
            </p>

            <div class="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 class="text-sm font-semibold text-gray-900 mb-3">Imzolovchilar</h3>
                <div class="space-y-2">
                    @foreach($document->signers as $signer)
                    <div class="flex items-center justify-between text-sm">
                        <span class="text-gray-700">
                            {{ strtoupper($signer->identifier_type) }}: {{ $signer->identifier }}
                        </span>
                        <span class="text-green-600 flex items-center">
                            <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                            </svg>
                            {{ $signer->signed_at->format('d.m.Y H:i') }}
                        </span>
                    </div>
                    @endforeach
                </div>
            </div>

            <p class="text-sm text-gray-500">
                Hujjat arxivga saqlangan va to'liq kuchga kirgan.
            </p>
        </div>
    </div>
</div>
@endsection
