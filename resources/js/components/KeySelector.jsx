import React, { useState } from 'react';

export default function KeySelector({ keys, selectedKey, onSelect, onLoadKeys, loading }) {
    console.log('KeySelector - keys:', keys, 'loading:', loading);

    const handleLoadKeys = async () => {
        await onLoadKeys();
    };

    const handleSelectKey = (key) => {
        onSelect(key);
    };

    const getKeyId = (cert) => {
        return cert.id || (cert.disk + cert.path + cert.name);
    };

    return (
        <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">E-imzo kalitini tanlang</h3>
            <p className="text-sm text-gray-600 mb-2">Kalitlar soni: {keys.length}, Loading: {loading ? 'Ha' : 'Yo\'q'}</p>

            {/*{keys.length === 0 && !loading && (*/}
            {/*    <button*/}
            {/*        onClick={handleLoadKeys}*/}
            {/*        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-150 ease-in-out flex items-center justify-center"*/}
            {/*    >*/}
            {/*        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">*/}
            {/*            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>*/}
            {/*        </svg>*/}
            {/*        Kalitlarni yuklash*/}
            {/*    </button>*/}
            {/*)}*/}

            {loading && (
                <div className="flex items-center justify-center py-8">
                    <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="ml-3 text-gray-600">Kalitlar yuklanmoqda...</span>
                </div>
            )}

            {keys.length > 0 && (
                <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
                    {keys.map((cert) => {
                        const keyId = getKeyId(cert);
                        const isSelected = selectedKey && getKeyId(selectedKey) === keyId;

                        return (
                            <div
                                key={keyId}
                                onClick={() => handleSelectKey(cert)}
                                className={`p-4 border rounded-lg cursor-pointer transition ${
                                    isSelected
                                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500'
                                        : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'
                                }`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <p className="font-semibold text-gray-900">
                                            {cert.CN || 'Noma\'lum'}
                                        </p>
                                        {cert.PINFL && (
                                            <p className="text-sm text-gray-600 mt-1">
                                                <span className="font-medium">PINFL:</span> {cert.PINFL}
                                            </p>
                                        )}
                                        {cert.TIN && (
                                            <p className="text-sm text-gray-600 mt-1">
                                                <span className="font-medium">INN:</span> {cert.TIN}
                                            </p>
                                        )}
                                        <p className="text-sm text-gray-600">
                                            <span className="font-medium">Seriya:</span> {cert.serialNumber || 'N/A'}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {cert.O || ''} {cert.T ? `(${cert.T})` : ''}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Amal qilish: {cert.validFrom ? new Date(cert.validFrom).toLocaleDateString() : ''} - {cert.validTo ? new Date(cert.validTo).toLocaleDateString() : ''}
                                        </p>
                                    </div>
                                    <div className="ml-4">
                                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {keys.length > 0 && (
                <button
                    onClick={handleLoadKeys}
                    disabled={loading}
                    className="mt-3 w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-lg transition duration-150 ease-in-out disabled:opacity-50"
                >
                    <svg className="inline w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                    </svg>
                    Kalitlarni qayta yuklash
                </button>
            )}
        </div>
    );
}
