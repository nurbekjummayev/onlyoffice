import React, { useEffect } from 'react';

export default function Alert({ message, type = 'info', onClose }) {
    const colors = {
        success: 'bg-green-50 border-green-200 text-green-800',
        error: 'bg-red-50 border-red-200 text-red-800',
        info: 'bg-blue-50 border-blue-200 text-blue-800',
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            onClose && onClose();
        }, 5000);

        return () => clearTimeout(timer);
    }, [message, onClose]);

    if (!message) return null;

    return (
        <div className={`mb-4 p-4 rounded-lg border ${colors[type]}`}>
            {message}
        </div>
    );
}
