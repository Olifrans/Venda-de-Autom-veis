/**
 * ToastManager.js - Sistema de Notificações
 */
export class ToastManager {
    static container = null;
    static queue = [];
    static showing = false;

    static init() {
        this.container = document.getElementById('toastContainer');
    }

    static show(message, type = 'success', options = {}) {
        const toast = { message, type, ...options };
        this.queue.push(toast);
        this._processQueue();
    }

    static _processQueue() {
        if (this.showing || this.queue.length === 0 || !this.container) return;
        this.showing = true;
        const { message, type, withUndo, onUndo, duration = 3000 } = this.queue.shift();
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        const icons = { success:'✅', error:'❌', info:'ℹ️', warning:'⚠️' };
        
        if (withUndo) {
            toast.innerHTML = `<div class="toast-undo"><span>${icons[type]} ${message}</span><button class="undo-btn">↩️ Desfazer</button></div>`;
            toast.querySelector('.undo-btn').onclick = () => { onUndo?.(); toast.remove(); this.showing = false; this._processQueue(); };
        } else {
            toast.innerHTML = `${icons[type]} ${message}`;
        }
        
        this.container.appendChild(toast);
        
        const remove = () => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100px)';
            setTimeout(() => { toast.remove(); this.showing = false; this._processQueue(); }, 300);
        };
        
        setTimeout(remove, withUndo ? 5000 : duration);
    }
}