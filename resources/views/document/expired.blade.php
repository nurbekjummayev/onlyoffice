@extends('layouts.public')

@section('title', 'Muddat tugagan')

@section('content')
<div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <div class="p-8 text-center">
            <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-6">
                <svg class="h-10 w-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
            </div>

            <h2 class="text-2xl font-bold text-gray-900 mb-2">
                Hujjat imzolash muddati tugagan
            </h2>

            <p class="text-gray-600 mb-6">
                <span class="font-semibold">{{ $document->title }}</span> hujjatini imzolash muddati tugagan.
            </p>

            <div class="bg-gray-50 rounded-lg p-4 mb-6">
                <p class="text-sm text-gray-700">
                    <span class="font-medium">Muddat:</span>
                    {{ $document->deadline->format('d.m.Y H:i') }}
                </p>
            </div>

            <p class="text-sm text-gray-500">
                Qo'shimcha ma'lumot uchun hujjatni yuborgan tashkilot bilan bog'laning.
            </p>
        </div>
    </div>
</div>
@endsection
