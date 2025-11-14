import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import KeySelector from '../components/KeySelector';
import Alert from '../components/Alert';
import useEimzo from '../hooks/useEimzo';
import eimzoService from '../services/eimzo';
import { signDocument } from '../services/api';

export default function SignDocument() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [document, setDocument] = useState(null);
    const [loading, setLoading] = useState(true);
    const [signing, setSigning] = useState(false);
    const [alert, setAlert] = useState({ message: '', type: 'info' });

    const {
        isInitialized,
        isLoading: eimzoLoading,
        error: eimzoError,
        keys,
        selectedKey,
        setSelectedKey,
        loadKeys,
        createSignature,
    } = useEimzo();

    useEffect(() => {
        loadDocument();
    }, []);

    const loadDocument = async () => {
        try {
            setLoading(true);

            const pin = searchParams.get('pin');
            const id = searchParams.get('id');

            if (!pin || !id) {
                setAlert({ message: 'Noto\'g\'ri havola', type: 'error' });
                return;
            }

            // Fetch document data from backend
            const response = await fetch(`/hujjat/data?pin=${pin}&id=${id}`);
            const data = await response.json();

            if (!data.success) {
                throw new Error(data.message || 'Hujjat topilmadi');
            }

            setDocument(data.document);

            // Check if expired or completed
            if (data.document.is_expired) {
                navigate('/hujjat/expired', { state: { document: data.document } });
            } else if (data.document.is_fully_signed) {
                navigate('/hujjat/completed', { state: { document: data.document } });
            }

        } catch (err) {
            console.error('Load document error:', err);
            setAlert({ message: err.message || 'Hujjatni yuklashda xatolik', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleReloadKeys = async () => {
        try {
            await loadKeys();
        } catch (err) {
            setAlert({ message: err.message || 'Kalitlarni yuklashda xatolik', type: 'error' });
        }
    };

    const prepareDocumentContent = () => {
        if (!document) return '';

        let content = `HUJJAT: ${document.title}\n`;
        content += `ID: ${document.unique_id}\n`;
        content += `MUDDAT: ${document.deadline}\n`;
        content += '\n';
        content += 'IMZOLOVCHILAR:\n';

        document.signers.forEach((signer, index) => {
            content += `${index + 1}. ${signer.identifier_type.toUpperCase()}: ${signer.identifier}\n`;
        });

        content += '\n';

        if (document.content) {
            content += `MAZMUN:\n${document.content}\n`;
        }

        return content;
    };

    const handleSign = async () => {
        try {
            if (!selectedKey) {
                setAlert({ message: 'Iltimos, avval E-imzo kalitini tanlang', type: 'error' });
                return;
            }

            // Extract identifier from selected key
            const identifier = selectedKey.PINFL || selectedKey.TIN || selectedKey.UID;
            const identifierType = selectedKey.PINFL ? 'pinfl' : 'inn';

            if (!identifier) {
                setAlert({ message: 'Tanlangan kalitda PINFL/INN topilmadi', type: 'error' });
                return;
            }

            setSigning(true);

            // Prepare document content
            const documentContent = prepareDocumentContent();

            // Load key first (required by E-IMZO)
            const keyId = await eimzoService.loadKey(selectedKey);

            // Create PKCS#7 signature
            const pkcs7 = await createSignature(keyId, documentContent);

            // Send to backend
            const result = await signDocument({
                document_id: document.id,
                pkcs7: pkcs7,
                identifier: identifier,
                identifier_type: identifierType,
            });

            if (result.success) {
                setAlert({ message: 'Hujjat muvaffaqiyatli imzolandi!', type: 'success' });
                setTimeout(() => {
                    loadDocument(); // Reload to check status
                }, 2000);
            } else {
                throw new Error(result.message || 'Imzolashda xatolik');
            }

        } catch (err) {
            console.error('Sign error:', err);
            setAlert({ message: err.message || 'Imzolashda xatolik yuz berdi', type: 'error' });
        } finally {
            setSigning(false);
        }
    };

    console.log("asdasd", selectedKey)
    if (loading) {
        return (
            <PublicLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="text-center">
                        <svg className="animate-spin h-10 w-10 text-blue-600 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="mt-4 text-gray-600">Yuklanmoqda...</p>
                    </div>
                </div>
            </PublicLayout>
        );
    }

    if (!document) {
        return (
            <PublicLayout>
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Alert message={alert.message} type={alert.type} onClose={() => setAlert({ message: '', type: 'info' })} />
                </div>
            </PublicLayout>
        );
    }

    return (
        <PublicLayout title={document.title}>
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-8 text-white">
                        <h2 className="text-3xl font-bold">{document.title}</h2>
                        <p className="mt-2 text-blue-100">
                            Imzolash muddati: <span className="font-semibold">{document.deadline}</span>
                        </p>
                    </div>

                    <div className="p-6">
                        <Alert message={alert.message} type={alert.type} onClose={() => setAlert({ message: '', type: 'info' })} />

                        {/* Document Info */}
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">Hujjat haqida</h3>
                            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Holat:</span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                        document.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                                        document.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        document.status === 'completed' ? 'bg-green-100 text-green-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {document.status === 'draft' ? 'Qoralama' :
                                         document.status === 'pending' ? 'Kutilmoqda' :
                                         document.status === 'completed' ? 'Yakunlangan' : 'Muddati o\'tgan'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Signers List */}
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">Imzolovchilar</h3>
                            <div className="space-y-3">
                                {document.signers.map((signer) => (
                                    <div key={signer.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-center space-x-3">
                                            <div className="flex-shrink-0">
                                                {signer.status === 'signed' ? (
                                                    <svg className="w-6 h-6 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                                                    </svg>
                                                ) : (
                                                    <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd"/>
                                                    </svg>
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">
                                                    {signer.identifier_type.toUpperCase()}: {signer.identifier}
                                                </p>
                                                {signer.signed_at && (
                                                    <p className="text-xs text-gray-500">
                                                        Imzolangan: {signer.signed_at}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                            signer.status === 'signed' ? 'bg-green-100 text-green-800' :
                                            signer.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                            'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {signer.status === 'signed' ? 'Imzolangan' :
                                             signer.status === 'rejected' ? 'Rad etilgan' : 'Kutilmoqda'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Document Content */}
                        {document.content && (
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Hujjat matni</h3>
                                <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                                    <pre className="whitespace-pre-wrap text-sm text-gray-700">{document.content}</pre>
                                </div>
                            </div>
                        )}

                        {/* Key Selector */}
                        {!eimzoError && (
                            <KeySelector
                                keys={keys}
                                selectedKey={selectedKey}
                                onSelect={setSelectedKey}
                                onLoadKeys={handleReloadKeys}
                                loading={eimzoLoading}
                            />
                        )}

                        {eimzoError && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                                {eimzoError}
                            </div>
                        )}

                        {/* Show selected key info */}
                        {selectedKey && (
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-3">Tanlangan kalit</h3>
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <p className="text-sm font-medium text-gray-900">{selectedKey.CN}</p>
                                    <p className="text-xs text-gray-600 mt-1">
                                        {selectedKey.PINFL ? `PINFL: ${selectedKey.PINFL}` : `INN: ${selectedKey.TIN}`}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Serial: {selectedKey.serialNumber}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Sign Button */}
                        <div className="flex gap-3">
                            <button
                                onClick={handleSign}
                                disabled={!selectedKey || signing || !isInitialized}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-150 ease-in-out flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {signing ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Imzolanmoqda...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/>
                                        </svg>
                                        Hujjatni imzolash
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
