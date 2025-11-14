import { useState, useEffect } from 'react';
import eimzoService from '../services/eimzo';
import EIMZO_CONFIG from '../config/eimzoConfig';

export default function useEimzo() {
    const [isInitialized, setIsInitialized] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [keys, setKeys] = useState([]);
    const [selectedKey, setSelectedKey] = useState(null);
    const [version, setVersion] = useState(null);

    useEffect(() => {
        initEimzo();

        return () => {
            eimzoService.disconnect();
        };
    }, []);

    const initEimzo = async () => {
        try {
            setIsLoading(true);
            setError(null);

            // Initialize E-imzo WebSocket with API keys from config
            await eimzoService.init();

            // Get version info
            const versionInfo = eimzoService.version;
            setVersion(versionInfo);

            setIsInitialized(true);

            // Auto-load keys after initialization
            const keysList = await eimzoService.listAllKeys();
            console.log('Auto-loaded keys:', keysList);
            setKeys(keysList || []);

        } catch (err) {
            console.error('E-imzo initialization error:', err);

            // User-friendly error messages
            let errorMessage = err.message;
            if (err.message.includes('WebSocket')) {
                errorMessage = EIMZO_CONFIG.ERRORS.CONNECTION;
            }

            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const loadKeys = async () => {
        try {
            setIsLoading(true);
            setError(null);

            const keysList = await eimzoService.listAllKeys();
            setKeys(keysList || []);
            console.log(keysList)
            return keysList;
        } catch (err) {
            console.error('Load keys error:', err);
            setError(err.message || 'Kalitlarni yuklashda xatolik');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    const createSignature = async (keyId, data) => {
        try {
            setIsLoading(true);
            setError(null);

            const pkcs7 = await eimzoService.createPkcs7(keyId, data);
            return pkcs7;
        } catch (err) {
            console.error('Create signature error:', err);
            setError(err.message || 'Imzo yaratishda xatolik');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return {
        isInitialized,
        isLoading,
        error,
        keys,
        selectedKey,
        version,
        setSelectedKey,
        loadKeys,
        createSignature,
    };
}
