import { useLocation } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';

export default function ExpiredDocument() {
    const location = useLocation();
    const document = location.state?.document;

    return (
        <PublicLayout title="Muddat tugagan">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="p-8 text-center">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-6">
                            <svg className="h-10 w-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                        </div>

                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                            Hujjat imzolash muddati tugagan
                        </h2>

                        <p className="text-gray-600 mb-6">
                            <span className="font-semibold">{document?.title || 'Hujjat'}</span> imzolash muddati tugagan.
                        </p>

                        {document && (
                            <div className="bg-gray-50 rounded-lg p-4 mb-6">
                                <p className="text-sm text-gray-700">
                                    <span className="font-medium">Muddat:</span> {document.deadline}
                                </p>
                            </div>
                        )}

                        <p className="text-sm text-gray-500">
                            Qo'shimcha ma'lumot uchun hujjatni yuborgan tashkilot bilan bog'laning.
                        </p>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
