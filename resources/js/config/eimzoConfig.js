// E-IMZO Configuration
export const EIMZO_CONFIG = {
    // Version requirements
    MAJOR_VERSION: 3,
    MINOR_VERSION: 37,

    // WebSocket URL
    WS_URL: 'wss://127.0.0.1:64443/',

    // API Keys for different hosts
    API_KEYS_MAP: {
        'null': 'E0A205EC4E7B78BBB56AFF83A733A1BB9FD39D562E67978CC5E7D73B0951DB1954595A20672A63332535E13CC6EC1E1FC8857BB09E0855D7E76E411B6FA16E9D',
        'localhost': '96D0C1491615C82B9A54D9989779DF825B690748224C2B04F500F370D51827CE2644D8D4A82C18184D73AB8530BB8ED537269603F61DB0D03D2104ABF789970B',
        '127.0.0.1': 'A7BCFA5D490B351BE0754130DF03A068F855DB4333D43921125B9CF2670EF6A40370C646B90401955E1F7BC9CDBF59CE0B2C5467D820BE189C845D0B79CFC96F',
        'test.e-imzo.uz': 'DE783306B4717AFE4AE1B185E1D967C265AA397A35D8955C7D7E38A36F02798AA62FBABE2ABA15C888FE2F057474F35A5FC783D23005E4347A3E34D6C1DDBAE5',
        'test.e-imzo.local': 'D56ABC7F43A23466D9ADB1A2335E7430FCE0F46B0EC99B578D554333245FC071357AE9E7E2F75F96B73AEEE7E0D61AE84E414F5CD795D8B6484E5645CAF958FC'
    },

    // Get API keys array format for E-IMZO client
    getApiKeysArray() {
        const keys = [];
        Object.entries(this.API_KEYS_MAP).forEach(([host, key]) => {
            keys.push(host, key);
        });
        return keys;
    },

    // Get current host's API key
    getCurrentApiKey() {
        const hostname = window.location.hostname;
        return this.API_KEYS_MAP[hostname] || this.API_KEYS_MAP['localhost'];
    },

    // Error messages
    ERRORS: {
        CONNECTION: 'E-IMZO bilan bog\'lanishda xatolik. E-IMZO dasturi o\'rnatilmagan bo\'lishi mumkin.',
        BROWSER_NOT_SUPPORTED: 'Browser WebSocket texnologiyasini qo\'llab-quvvatlamaydi.',
        VERSION_OLD: 'E-IMZO dasturining yangi versiyasini o\'rnating.',
        WRONG_PASSWORD: 'Parol noto\'g\'ri.',
        NOT_FOUND: 'Kalit topilmadi.',
        TIMEOUT: 'Vaqt tugadi. Qaytadan urinib ko\'ring.'
    },

    // WebSocket error codes
    getErrorDescription(code) {
        const descriptions = {
            1000: 'Normal yopilish',
            1001: 'Server o\'chdi yoki sahifa yangilandi',
            1002: 'Protokol xatosi',
            1003: 'Noto\'g\'ri ma\'lumot turi',
            1004: 'Zaxirada',
            1005: 'Status kodi yo\'q',
            1006: 'Kutilmagan ravishda yopildi',
            1007: 'Noto\'g\'ri ma\'lumot formati',
            1008: 'Siyosat buzildi',
            1009: 'Xabar juda katta',
            1010: 'Kengaytma kutilgan',
            1011: 'Serverda kutilmagan xatolik',
            1015: 'TLS handshake xatosi'
        };
        return descriptions[code] || `Noma\'lum xato: ${code}`;
    }
};

export default EIMZO_CONFIG;
