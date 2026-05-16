/**
 * UIManager.js - Eventos de UI
 */
import { Renderer } from './Renderer.js';
import { FilterService } from '../logic/FilterService.js';
import { VehicleRepository } from '../data/repositories/VehicleRepo.js';
import { AuthService } from '../logic/AuthService.js';

export class UIManager {
    static init() {
        this._bindGlobalEvents();
        this._bindAuthEvents();
        this._bindFilterEvents();
    }

    static _bindGlobalEvents() {
        document.querySelector('.hamburger')?.addEventListener('click', () => {
            document.getElementById('navLinks')?.classList.toggle('active');
        });
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
            });
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
            }
        });
    }

    static _bindAuthEvents() {
        document.getElementById('btnLogin')?.addEventListener('click', () => {
            document.getElementById('loginModal').classList.add('active');
        });
        document.getElementById('btnCloseLogin')?.addEventListener('click', () => {
            document.getElementById('loginModal').classList.remove('active');
        });
        document.getElementById('loginForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const u = document.getElementById('loginUser').value;
            const p = document.getElementById('loginPass').value;
            App.handleLogin(u, p);
        });
        document.getElementById('btnLogout')?.addEventListener('click', () => App.handleLogout());
        this.updateAuthUI();
    }

    static _bindFilterEvents() {
        // Populate brand filter
        const brandSelect = document.getElementById('filterBrand');
        if (brandSelect) {
            FilterService.getAvailableBrands().forEach(b => {
                const opt = document.createElement('option');
                opt.value = b; opt.textContent = b;
                brandSelect.appendChild(opt);
            });
        }
        document.getElementById('btnApplyFilters')?.addEventListener('click', () => App.applyFilters());
        document.getElementById('btnResetFilters')?.addEventListener('click', () => App.resetFilters());
    }

    static updateAuthUI() {
        const logged = AuthService.isLoggedIn();
        Renderer.toggle(document.getElementById('authNotLogged'), !logged);
        Renderer.toggle(document.getElementById('authLogged'), logged);
        if (logged) {
            Renderer.setText('#userName', AuthService.getCurrentUser());
        }
    }

    static showToast(msg, type = 'success', withUndo = false, onUndo = null) {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        const icons = { success:'✅', error:'❌', info:'ℹ️', warning:'⚠️' };
        toast.innerHTML = withUndo 
            ? `<div class="toast-undo"><span>${icons[type]} ${msg}</span><button class="undo-btn">↩️ Desfazer</button></div>`
            : `${icons[type]} ${msg}`;
        container.appendChild(toast);
        if (withUndo) {
            toast.querySelector('.undo-btn').onclick = () => { onUndo?.(); toast.remove(); };
            setTimeout(() => toast.remove(), 5000);
        } else {
            setTimeout(() => { toast.style.opacity='0'; setTimeout(()=>toast.remove(),300); }, 3000);
        }
    }
}