/**
 * AuthService.js - Lógica de Autenticação
 */
export class AuthService {
    static CONFIG = {
        adminUser: 'admin',
        adminPass: 'admin123',
        storageKey: 'autoelite_auth',
        sessionTimeout: 3600000
    };

    static login(username, password) {
        if (username === this.CONFIG.adminUser && password === this.CONFIG.adminPass) {
            const session = {
                user: username,
                loginAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + this.CONFIG.sessionTimeout).toISOString()
            };
            localStorage.setItem(this.CONFIG.storageKey, JSON.stringify(session));
            return { success: true, user: username };
        }
        return { success: false, error: 'Credenciais inválidas' };
    }

    static logout() {
        localStorage.removeItem(this.CONFIG.storageKey);
        return true;
    }

    static isLoggedIn() {
        const session = this._getSession();
        if (!session) return false;
        if (new Date(session.expiresAt) < new Date()) {
            this.logout();
            return false;
        }
        return true;
    }

    static getCurrentUser() {
        return this._getSession()?.user || null;
    }

    static _getSession() {
        try {
            const data = localStorage.getItem(this.CONFIG.storageKey);
            return data ? JSON.parse(data) : null;
        } catch { return null; }
    }

    static extendSession() {
        if (!this.isLoggedIn()) return false;
        const session = this._getSession();
        session.expiresAt = new Date(Date.now() + this.CONFIG.sessionTimeout).toISOString();
        localStorage.setItem(this.CONFIG.storageKey, JSON.stringify(session));
        return true;
    }
}