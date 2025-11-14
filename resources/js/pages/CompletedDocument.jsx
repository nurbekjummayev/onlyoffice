import { useLocation } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';

export default function CompletedDocument() {
    const location = useLocation();
    const document = location.state?.document;

    return (
        <PublicLayout title="Imzolash yakunlangan">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="p-8 text-center">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
                            <svg className="h-10 w-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                            </svg>
                        </div>

                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                            Hujjat to'liq imzolangan
                        </h2>

                        <p className="text-gray-600 mb-6">
                            <span className="font-semibold">{document?.title || 'Hujjat'}</span> barcha imzolovchilar tomonidan imzolangan.
                        </p>

                        {document?.signers && document.signers.length > 0 && (
                            <div className="bg-gray-50 rounded-lg p-4 mb-6">
                                <h3 className="text-sm font-semibold text-gray-900 mb-3">Imzolovchilar</h3>
                                <div className="space-y-2">
                                    {document.signers.map((signer) => (
                                        <div key={signer.id} className="flex items-center justify-between text-sm">
                                            <span className="text-gray-700">
                                                {signer.identifier_type.toUpperCase()}: {signer.identifier}
                                            </span>
                                            <span className="text-green-600 flex items-center">
                                                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                                                </svg>
                                                {signer.signed_at}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <p className="text-sm text-gray-500">
                            Hujjat arxivga saqlangan va to'liq kuchga kirgan.
                        </p>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
