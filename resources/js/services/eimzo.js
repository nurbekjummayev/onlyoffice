import EIMZO_CONFIG from '../config/eimzoConfig';

class EimzoService {
    constructor() {
        this.WS_URL = window.location.protocol.toLowerCase() === "https:"
            ? "wss://127.0.0.1:64443/service/cryptapi"
            : "ws://127.0.0.1:64646/service/cryptapi";
        this.API_KEYS = [];
        this.isConnected = false;
        this.reconnectTimer = null;
        this.version = { major: 0, minor: 0 };
    }

    async init(apiKeys = null) {
        // Use provided API keys or get from config
        this.API_KEYS = apiKeys || EIMZO_CONFIG.getApiKeysArray();

        try {
            await this.installApiKeys();
            await this.checkVersion();
            return true;
        } catch (error) {
            console.error('E-IMZO init error:', error);
            throw error;
        }
    }

    // Call WebSocket method - creates a new connection for each call (like CAPIWS)
    callMethod(messageObject) {
        return new Promise((resolve, reject) => {
            if (!window.WebSocket) {
                reject(new Error('WebSocket not supported'));
                return;
            }

            let socket;
            try {
                socket = new WebSocket(this.WS_URL);
            } catch (e) {
                reject(e);
                return;
            }

            socket.onclose = (e) => {
                if (e.code !== 1000) {
                    reject(new Error(EIMZO_CONFIG.getErrorDescription(e.code)));
                }
            };

            socket.onmessage = (event) => {
                const data = JSON.parse(event.data);
                console.log('WS Response:', data);
                socket.close();

                if (data.success) {
                    resolve(data);
                } else {
                    reject(data.reason || 'Unknown error');
                }
            };

            socket.onerror = (error) => {
                console.error('WebSocket error:', error);
                reject(new Error(EIMZO_CONFIG.ERRORS.CONNECTION));
            };

            socket.onopen = () => {
                console.log('Sending message:', messageObject);
                socket.send(JSON.stringify(messageObject));
            };
        });
    }

    async installApiKeys() {
        console.log('Installing API keys:', this.API_KEYS);
        const result = await this.callMethod({
            name: 'apikey',
            arguments: this.API_KEYS
        });
        console.log('API keys installed successfully:', result);
        return result;
    }

    async checkVersion() {
        const result = await this.callMethod({ name: 'version' });

        if (result.major && result.minor) {
            this.version.major = parseInt(result.major);
            this.version.minor = parseInt(result.minor);

            const installedVersion = this.version.major * 100 + this.version.minor;
            const requiredVersion = EIMZO_CONFIG.MAJOR_VERSION * 100 + EIMZO_CONFIG.MINOR_VERSION;

            if (installedVersion < requiredVersion) {
                throw new Error(EIMZO_CONFIG.ERRORS.VERSION_OLD);
            }
        }

        return this.version;
    }

    async listAllKeys() {
        const result = await this.callMethod({
            plugin: 'pfx',
            name: 'list_all_certificates'
        });

        console.log('Raw certificates from E-IMZO:', result.certificates);

        // Parse certificates like in demo code
        const keys = [];
        if (result.certificates) {
            for (const cert of result.certificates) {
                console.log('Processing certificate:', cert);
                console.log('Original alias:', cert.alias);

                const x500name_ex = cert.alias.toUpperCase()
                    .replace(/1\.2\.860\.3\.16\.1\.1=/g, 'INN=')
                    .replace(/1\.2\.860\.3\.16\.1\.2=/g, 'PINFL=');

                console.log('Processed x500name:', x500name_ex);

                // Exact implementation from demo code
                const _getX500Val = (s, f) => {
                    const regex = new RegExp(`(^|,)${f}=([^,]*)`, 'i');
                    const match = s.match(regex);
                    return match ? match[2] : '';
                };

                const validFrom = _getX500Val(x500name_ex, 'VALIDFROM');
                const validTo = _getX500Val(x500name_ex, 'VALIDTO');

                const key = {
                    disk: cert.disk,
                    path: cert.path,
                    name: cert.name,
                    alias: cert.alias,
                    serialNumber: _getX500Val(x500name_ex, 'SERIALNUMBER'),
                    validFrom: validFrom ? validFrom.replace(/\./g, '-').replace(' ', 'T') : '',
                    validTo: validTo ? validTo.replace(/\./g, '-').replace(' ', 'T') : '',
                    CN: _getX500Val(x500name_ex, 'CN'),
                    TIN: _getX500Val(x500name_ex, 'INN') || _getX500Val(x500name_ex, 'UID'),
                    UID: _getX500Val(x500name_ex, 'UID'),
                    PINFL: _getX500Val(x500name_ex, 'PINFL'),
                    O: _getX500Val(x500name_ex, 'O'),
                    T: _getX500Val(x500name_ex, 'T'),
                    type: 'pfx',
                    id: cert.disk + cert.path + cert.name
                };

                console.log('Parsed key:', key);
                console.log('CN:', key.CN);
                console.log('TIN:', key.TIN, 'PINFL:', key.PINFL);
                console.log('Serial:', key.serialNumber);
                console.log('ValidFrom:', key.validFrom, 'ValidTo:', key.validTo);

                // Accept all keys for now
                keys.push(key);
            }
        }

        console.log('Final keys array:', keys);
        return keys;
    }

    async loadKey(cert) {
        const result = await this.callMethod({
            plugin: 'pfx',
            name: 'load_key',
            arguments: [cert.disk, cert.path, cert.name, cert.alias]
        });
        return result.keyId;
    }

    async createPkcs7(keyId, data, detached = true) {
        const data64 = btoa(unescape(encodeURIComponent(data)));

        const result = await this.callMethod({
            plugin: 'pkcs7',
            name: 'create_pkcs7',
            arguments: [data64, keyId, detached ? 'yes' : 'no']
        });

        return result.pkcs7_64;
    }

    disconnect() {
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
        }
        // No persistent connection to close
    }
}

export default new EimzoService();
