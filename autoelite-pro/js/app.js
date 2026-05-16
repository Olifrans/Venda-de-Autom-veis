/**
 * app.js - Ponto de Entrada
 */
import { db } from './data/Database.js';
import { VehicleRepository } from './data/repositories/VehicleRepo.js';
import { ClientRepository } from './data/repositories/ClientRepo.js';
import { FinanceRepository } from './data/repositories/FinanceRepo.js';
import { AuthService } from './logic/AuthService.js';
import { FilterService } from './logic/FilterService.js';
import { ChatbotService } from './logic/ChatbotService.js';
import { Renderer } from './view/Renderer.js';
import { UIManager } from './view/UIManager.js';
import { ModalManager } from './view/ModalManager.js';
import { ToastManager } from './view/ToastManager.js';

const App = {
    state: { currentFilters: { ...FilterService.DEFAULTS }, currentVehicle: null, chatbot: null },

    async init() {
        console.log('🚗 AutoElite Pro - Iniciando...');
        db.seedIfEmpty();
        this._initTheme();
        this._registerModals();
        UIManager.init();
        ToastManager.init();
        await this._renderInitialContent();
        this.state.chatbot = new ChatbotService();
        this._initChatbot();
        this._bindAppEvents();
        console.log('✅ Sistema inicializado!');
    },

    _initTheme() {
        const saved = localStorage.getItem('autoelite_theme');
        if (saved) document.documentElement.setAttribute('data-theme', saved);
        document.getElementById('btnThemeToggle')?.addEventListener('click', () => {
            const curr = document.documentElement.getAttribute('data-theme');
            const next = curr === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('autoelite_theme', next);
            document.getElementById('btnThemeToggle').textContent = next === 'dark' ? '☀️' : '🌙';
        });
    },

    _registerModals() {
        ModalManager.register('loginModal', { onClose: () => document.getElementById('loginUser')?.focus() });
        ModalManager.register('vehicleModal', { onClose: () => { App.state.currentVehicle = null; } });
        ModalManager.register('adminModal', {
            onOpen: () => {
                if (!AuthService.isLoggedIn()) { ModalManager.get('loginModal')?.open(); return false; }
                this._renderDashboard();
            }
        });
        ModalManager.register('crudFormModal');
    },

    async _renderInitialContent() {
        const vehicles = FilterService.apply(App.state.currentFilters);
        Renderer.vehicleGrid(vehicles, 'vehiclesGrid', (v) => this.openVehicleDetails(v.id));
        this._renderFinanceCards();
        this._updateHeroStats();
    },

    _renderFinanceCards() {
        const grid = document.getElementById('financeGrid');
        if (!grid) return;
        const finance = FinanceRepository.all();
        grid.innerHTML = finance.map(f => `
            <div class="finance-card">
                <div class="bank-logo">${f.icone}</div>
                <h3>${f.nome}</h3>
                <div class="rate">${f.taxa}% <small>a.m.</small></div>
                <ul>
                    <li>Até ${f.prazo} parcelas</li>
                    <li>Entrada a partir de ${f.entrada}%</li>
                    <li>Avaliação: ⭐ ${f.avaliacao}/5</li>
                </ul>
                <button class="btn btn-primary" style="width:100%;margin-top:1rem;" onclick="App.showToast('Simulação iniciada!', 'success')">Simular</button>
            </div>`).join('');
    },

    _updateHeroStats() {
        const stats = VehicleRepository.getStats();
        Renderer.setText('#statVehicles', `${stats.total}+`);
    },

    _bindAppEvents() {
        // Vehicle modal
        document.getElementById('btnCloseVehicleModal')?.addEventListener('click', () => this.closeVehicleDetails());
        document.getElementById('btnContactVehicle')?.addEventListener('click', () => {
            if (App.state.currentVehicle) {
                ToastManager.show(`📞 Interesse em ${App.state.currentVehicle.displayName}!`, 'success');
                this.closeVehicleDetails();
            }
        });
        document.getElementById('btnSimulateFinance')?.addEventListener('click', () => {
            if (App.state.currentVehicle) {
                const fin = FinanceRepository.all()[0];
                const entry = App.state.currentVehicle.preco * (fin.entrada/100);
                const parcel = Math.round((App.state.currentVehicle.preco - entry) / fin.prazo * (1+fin.taxa/100));
                ToastManager.show(`💰 ${fin.prazo}x de R$ ${parcel.toLocaleString('pt-BR')}`, 'info');
                this.closeVehicleDetails();
            }
        });

        // Admin tabs
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
                if (tab.dataset.tab === 'dashboard') this._renderDashboard();
                if (tab.dataset.tab === 'vehicles') this._renderVehiclesTable();
                if (tab.dataset.tab === 'clients') this._renderClientsTable();
                if (tab.dataset.tab === 'finance') this._renderFinanceTable();
            });
        });

        // Admin buttons
        document.getElementById('btnAdmin')?.addEventListener('click', () => ModalManager.get('adminModal')?.open());
        document.getElementById('btnCloseAdmin')?.addEventListener('click', () => ModalManager.get('adminModal')?.close());
        document.getElementById('btnAddVehicle')?.addEventListener('click', () => this._openCrudForm('vehicle'));
        document.getElementById('btnAddClient')?.addEventListener('click', () => this._openCrudForm('client'));
        document.getElementById('btnAddFinance')?.addEventListener('click', () => this._openCrudForm('finance'));
        document.getElementById('btnCloseCrudForm')?.addEventListener('click', () => ModalManager.get('crudFormModal')?.close());

        // Contact form
        document.getElementById('contactForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            ToastManager.show('📩 Mensagem enviada! Entraremos em contato.', 'success');
            e.target.reset();
        });
    },

    openVehicleDetails(id) {
        const vehicle = VehicleRepository.find(id);
        if (!vehicle) return;
        App.state.currentVehicle = vehicle;
        Renderer.setText('#modalVehicleTitle', vehicle.displayName);
        Renderer.setText('#modalVehicleName', vehicle.displayName);
        Renderer.setText('#modalVehicleYear', vehicle.ano);
        Renderer.setText('#modalVehicleColor', vehicle.cor);
        Renderer.setText('#modalVehicleKm', vehicle.formattedKm);
        Renderer.setText('#modalVehicleTrans', vehicle.cambio);
        Renderer.setText('#modalVehicleFuel', vehicle.combustivel);
        Renderer.setText('#modalVehicleCondition', vehicle.condicao);
        Renderer.setText('#modalVehiclePrice', vehicle.formattedPrice);
        document.getElementById('modalVehicleImage').textContent = vehicle.imagem;
        ModalManager.get('vehicleModal')?.open();
    },

    closeVehicleDetails() { ModalManager.get('vehicleModal')?.close(); },

    applyFilters() {
        const filters = {
            brand: document.getElementById('filterBrand')?.value || '',
            condition: document.getElementById('filterCondition')?.value || '',
            maxPrice: parseFloat(document.getElementById('filterPrice')?.value) || Infinity,
            minYear: parseInt(document.getElementById('filterYear')?.value) || 1900
        };
        App.state.currentFilters = { ...App.state.currentFilters, ...filters };
        const vehicles = FilterService.apply(App.state.currentFilters);
        Renderer.vehicleGrid(vehicles, 'vehiclesGrid', (v) => this.openVehicleDetails(v.id));
        ToastManager.show(`🔍 ${vehicles.length} veículo(s) encontrado(s)`, 'info');
    },

    resetFilters() {
        App.state.currentFilters = FilterService.reset();
        ['filterBrand','filterCondition','filterPrice','filterYear'].forEach(id => {
            const el = document.getElementById(id); if (el) el.value = '';
        });
        this.applyFilters();
    },

    handleLogin(username, password) {
        const result = AuthService.login(username, password);
        if (result.success) {
            UIManager.updateAuthUI();
            ModalManager.get('loginModal')?.close();
            ModalManager.get('adminModal')?.open();
            ToastManager.show(`👋 Bem-vindo, ${result.user}!`, 'success');
        } else {
            ToastManager.show(result.error, 'error');
        }
    },

    handleLogout() {
        AuthService.logout();
        UIManager.updateAuthUI();
        ModalManager.get('adminModal')?.close();
        ToastManager.show('👋 Até logo!', 'info');
    },

    _renderDashboard() {
        const vStats = VehicleRepository.getStats();
        Renderer.setHTML('#dashboardStats', Renderer.dashboardStats({ ...vStats, clients: ClientRepository.all().length }));
    },

    _renderVehiclesTable() {
        const tbody = document.getElementById('vehiclesTableBody');
        if (!tbody) return;
        const vehicles = VehicleRepository.all();
        tbody.innerHTML = vehicles.length === 0 
            ? `<tr><td colspan="7"><div class="empty-state">Nenhum veículo</div></td></tr>`
            : vehicles.map(v => `<tr>
                <td>#${v.id}</td><td>${v.marca}</td><td>${v.modelo}</td><td>${v.ano}</td>
                <td>${v.formattedPrice}</td><td><span class="badge ${v.badgeClass}">${v.condicao}</span></td>
                <td><div class="action-btns">
                    <button class="btn-edit" onclick="App._openCrudForm('vehicle',${v.id})">✏️</button>
                    <button class="btn-delete" onclick="App._deleteItem('vehicles',${v.id})">🗑️</button>
                </div></td></tr>`).join('');
    },

    _renderClientsTable() {
        const tbody = document.getElementById('clientsTableBody');
        if (!tbody) return;
        const clients = ClientRepository.all();
        tbody.innerHTML = clients.length === 0
            ? `<tr><td colspan="7"><div class="empty-state">Nenhum cliente</div></td></tr>`
            : clients.map(c => `<tr>
                <td>#${c.id}</td><td>${c.nome}</td><td>${c.formattedCpf}</td><td>${c.formattedPhone}</td>
                <td>${c.email}</td><td>${c.cidade}</td>
                <td><div class="action-btns">
                    <button class="btn-edit" onclick="App._openCrudForm('client',${c.id})">✏️</button>
                    <button class="btn-delete" onclick="App._deleteItem('clients',${c.id})">🗑️</button>
                </div></td></tr>`).join('');
    },

    _renderFinanceTable() {
        const tbody = document.getElementById('financeTableBody');
        if (!tbody) return;
        const finance = FinanceRepository.all();
        tbody.innerHTML = finance.length === 0
            ? `<tr><td colspan="7"><div class="empty-state">Nenhuma financeira</div></td></tr>`
            : finance.map(f => `<tr>
                <td>#${f.id}</td><td>${f.icone} ${f.nome}</td><td>${f.formattedRate}</td><td>${f.prazo}x</td>
                <td>${f.formattedEntry}</td><td>⭐ ${f.avaliacao}</td>
                <td><div class="action-btns">
                    <button class="btn-edit" onclick="App._openCrudForm('finance',${f.id})">✏️</button>
                    <button class="btn-delete" onclick="App._deleteItem('finance',${f.id})">🗑️</button>
                </div></td></tr>`).join('');
    },

    _openCrudForm(type, id = null) {
        ModalManager.get('crudFormModal')?.open({ type, id });
        // Simplified: in production, build form dynamically based on type/id
        document.getElementById('crudFormTitle').textContent = `${id ? '✏️ Editar' : '➕ Novo'} ${type === 'vehicle' ? 'Veículo' : type === 'client' ? 'Cliente' : 'Financeira'}`;
        document.getElementById('crudFormBody').innerHTML = `<p class="text-center">Formulário simplificado para demo. Em produção, campos dinâmicos seriam gerados aqui.</p>
            <div class="form-actions">
                <button class="btn-save" onclick="ModalManager.get('crudFormModal')?.close(); ToastManager.show('✅ Salvo! (demo)', 'success')">💾 Salvar</button>
                <button class="btn-cancel" onclick="ModalManager.get('crudFormModal')?.close()">Cancelar</button>
            </div>`;
    },

    _deleteItem(collection, id) {
        if (!confirm('Tem certeza que deseja excluir?')) return;
        const repo = collection === 'vehicles' ? VehicleRepository : collection === 'clients' ? ClientRepository : FinanceRepository;
        const deleted = repo.delete(id);
        if (deleted) {
            ToastManager.show('🗑️ Item excluído', 'warning', true, () => {
                repo.undo();
                if (collection === 'vehicles') { this._renderVehiclesTable(); Renderer.vehicleGrid(VehicleRepository.all(), 'vehiclesGrid', v => this.openVehicleDetails(v.id)); }
                if (collection === 'clients') this._renderClientsTable();
                if (collection === 'finance') this._renderFinanceTable();
            });
            if (collection === 'vehicles') { this._renderVehiclesTable(); Renderer.vehicleGrid(VehicleRepository.all(), 'vehiclesGrid', v => this.openVehicleDetails(v.id)); }
            if (collection === 'clients') this._renderClientsTable();
            if (collection === 'finance') this._renderFinanceTable();
        }
    },

    _initChatbot() {
        const toggle = document.getElementById('chatbotToggle');
        const window = document.getElementById('chatbotWindow');
        const input = document.getElementById('chatInput');
        if (!toggle || !window) return;
        
        toggle.addEventListener('click', () => {
            window.classList.toggle('active');
            document.getElementById('chatBadge').style.display = 'none';
            input?.focus();
        });
        
        document.getElementById('btnSendChat')?.addEventListener('click', () => this._sendChat());
        input?.addEventListener('keypress', (e) => { if (e.key === 'Enter') this._sendChat(); });
        
        document.getElementById('btnVoiceInput')?.addEventListener('click', async () => {
            try {
                const text = await ChatbotService.voiceToText();
                if (input) { input.value = text; this._sendChat(); }
            } catch { ToastManager.show('🎤 Erro no reconhecimento', 'warning'); }
        });
        
        setTimeout(() => {
            this._addBotMessage('Olá! 👋 Sou o assistente da AutoElite. Como posso ajudar?');
            this._showChatOptions([
                { label: '🚗 Ver veículos', action: 'list_vehicles' },
                { label: '💰 Simular financiamento', action: 'simulate_finance' }
            ]);
        }, 1000);
    },

    async _sendChat() {
        const input = document.getElementById('chatInput');
        const text = input?.value.trim();
        if (!text || !this.state.chatbot) return;
        this._addUserMessage(text);
        input.value = '';
        this._showTyping();
        try {
            const response = await this.state.chatbot.process(text);
            this._hideTyping();
            this._addBotMessage(response.text);
            if (response.options) this._showChatOptions(response.options);
        } catch {
            this._hideTyping();
            this._addBotMessage('Desculpe, ocorreu um erro. Tente novamente.');
        }
    },

    _addBotMessage(text) {
        const container = document.getElementById('chatMessages');
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'message bot';
        div.innerHTML = `${text}<div class="time">${new Date().toLocaleTimeString('pt-BR')}</div>`;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
    },

    _addUserMessage(text) {
        const container = document.getElementById('chatMessages');
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'message user';
        div.innerHTML = `${text}<div class="time">${new Date().toLocaleTimeString('pt-BR')}</div>`;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
    },

    _showTyping() {
        const container = document.getElementById('chatMessages');
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'typing-indicator';
        div.id = 'typingIndicator';
        div.innerHTML = '<span></span><span></span><span></span>';
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
    },

    _hideTyping() { document.getElementById('typingIndicator')?.remove(); },

    _showChatOptions(options) {
        const container = document.getElementById('chatMessages');
        if (!container) return;
        container.querySelectorAll('.chat-options')?.forEach(el => el.remove());
        const div = document.createElement('div');
        div.className = 'chat-options';
        div.innerHTML = options.map(opt => `<button class="chat-option" data-action="${opt.action}">${opt.label}</button>`).join('');
        div.querySelectorAll('.chat-option').forEach(btn => {
            btn.addEventListener('click', async () => {
                this._addUserMessage(btn.textContent);
                this._showTyping();
                try {
                    const response = await this.state.chatbot.process(btn.dataset.action);
                    this._hideTyping();
                    this._addBotMessage(response.text);
                    if (response.options) this._showChatOptions(response.options);
                } catch { this._hideTyping(); this._addBotMessage('Erro ao processar.'); }
            });
        });
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
    },

    showToast: (msg, type, withUndo, onUndo) => ToastManager.show(msg, type, { withUndo, onUndo })
};

// Export for inline handlers
window.App = App;
document.addEventListener('DOMContentLoaded', () => App.init().catch(console.error));