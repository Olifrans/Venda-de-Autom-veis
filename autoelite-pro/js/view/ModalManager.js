/**
 * ModalManager.js - Controle de Modais
 */
export class ModalManager {
    static modals = new Map();

    static register(id, config = {}) {
        const modal = document.getElementById(id);
        if (!modal) return null;
        const instance = {
            element: modal,
            config: { closeOnOverlay: true, closeOnEsc: true, onOpen: null, onClose: null, ...config },
            isOpen: false, _data: null,
            open(data = null) {
                if (this.isOpen) return;
                this.element.classList.add('active');
                document.body.style.overflow = 'hidden';
                this.isOpen = true;
                if (data) this._data = data;
                this.config.onOpen?.(data);
                return this;
            },
            close() {
                if (!this.isOpen) return;
                this.element.classList.remove('active');
                document.body.style.overflow = '';
                this.isOpen = false;
                this.config.onClose?.(this._data);
                this._data = null;
                return this;
            },
            toggle() { return this.isOpen ? this.close() : this.open(); },
            getData() { return this._data; }
        };
        if (instance.config.closeOnOverlay) {
            modal.addEventListener('click', (e) => { if (e.target === modal) instance.close(); });
        }
        this.modals.set(id, instance);
        return instance;
    }
    static get(id) { return this.modals.get(id); }
    static closeAll() { this.modals.forEach(m => m.close()); }
}