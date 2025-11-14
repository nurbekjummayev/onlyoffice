export default function PublicLayout({ children, title = 'Elektron hujjat imzolash tizimi' }) {
    return (
        <div className="bg-gray-50 min-h-screen">
            <nav className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-semibold text-gray-900">
                                Elektron hujjat imzolash tizimi
                            </h1>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="py-10">
                {children}
            </main>

            <footer className="bg-white border-t border-gray-200 mt-auto">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                    <p className="text-center text-gray-500 text-sm">
                        &copy; {new Date().getFullYear()} E-imzo tizimi. Barcha huquqlar himoyalangan.
                    </p>
                </div>
            </footer>
        </div>
    );
}
