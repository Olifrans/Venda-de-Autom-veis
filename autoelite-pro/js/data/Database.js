/**
 * Database.js - Camada de Acesso a Dados
 * Gerencia persistência via localStorage com suporte a undo
 */
export class Database {
    constructor(prefix = 'autoelite_') {
        this.prefix = prefix;
        this.undoStack = new Map();
        this.MAX_UNDO = 10;
    }

    // === OPERAÇÕES BÁSICAS ===
    get(collection) {
        try {
            const data = localStorage.getItem(this.prefix + collection);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error(`[DB] Erro ao ler ${collection}:`, error);
            return [];
        }
    }

    set(collection, data, enableUndo = true) {
        try {
            if (enableUndo) this._saveUndoState(collection);
            localStorage.setItem(this.prefix + collection, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error(`[DB] Erro ao salvar ${collection}:`, error);
            return false;
        }
    }

    // === CRUD ===
    create(collection, item) {
        const items = this.get(collection);
        item.id = item.id || this._generateId(items);
        item.createdAt = item.createdAt || new Date().toISOString();
        item.updatedAt = item.updatedAt || new Date().toISOString();
        items.push(item);
        this.set(collection, items);
        return item;
    }

    read(collection, id) {
        return this.get(collection).find(item => item.id === id) || null;
    }

    update(collection, id, updates) {
        const items = this.get(collection);
        const index = items.findIndex(item => item.id === id);
        if (index === -1) return null;
        
        items[index] = {
            ...items[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };
        this.set(collection, items);
        return items[index];
    }

    delete(collection, id) {
        const items = this.get(collection);
        const deleted = items.find(item => item.id === id);
        if (!deleted) return null;
        
        const filtered = items.filter(item => item.id !== id);
        this.set(collection, filtered);
        return deleted;
    }

    // === UNDO ===
    _saveUndoState(collection) {
        const stack = this.undoStack.get(collection) || [];
        const currentState = this.get(collection);
        stack.push({
            data: JSON.parse(JSON.stringify(currentState)),
            timestamp: Date.now()
        });
        if (stack.length > this.MAX_UNDO) stack.shift();
        this.undoStack.set(collection, stack);
    }

    undo(collection) {
        const stack = this.undoStack.get(collection) || [];
        if (stack.length === 0) return false;
        const previous = stack.pop();
        localStorage.setItem(this.prefix + collection, JSON.stringify(previous.data));
        this.undoStack.set(collection, stack);
        return true;
    }

    // === BUSCA E FILTRO ===
    search(collection, query, fields = []) {
        const items = this.get(collection);
        const lowerQuery = query.toLowerCase();
        return items.filter(item =>
            fields.some(field => item[field]?.toString().toLowerCase().includes(lowerQuery))
        );
    }

    filter(collection, criteria) {
        const items = this.get(collection);
        return items.filter(item =>
            Object.entries(criteria).every(([key, value]) => {
                if (value === '' || value === null) return true;
                return item[key] == value;
            })
        );
    }

    // === UTILITÁRIOS ===
    _generateId(items) {
        return items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
    }

    // === SEED DATA ===
    seedIfEmpty() {
        const seeds = {
            vehicles: this._seedVehicles(),
            clients: this._seedClients(),
            finance: this._seedFinance()
        };
        Object.entries(seeds).forEach(([key, data]) => {
            if (this.get(key).length === 0) {
                this.set(key, data, false);
            }
        });
    }

    _seedVehicles() {
        return [
            { id: 1, marca: 'Toyota', modelo: 'Corolla Cross', ano: 2025, cor: 'Branco', preco: 189900, km: 0, cambio: 'CVT', combustivel: 'Flex', condicao: 'Novo', imagem: '🚙' },
            { id: 2, marca: 'Honda', modelo: 'Civic', ano: 2024, cor: 'Prata', preco: 159900, km: 12000, cambio: 'Automático', combustivel: 'Gasolina', condicao: 'Seminovo', imagem: '🚗' },
            { id: 3, marca: 'Volkswagen', modelo: 'T-Cross', ano: 2025, cor: 'Preto', preco: 149900, km: 0, cambio: 'Automático', combustivel: 'Flex', condicao: 'Novo', imagem: '🚙' },
            { id: 4, marca: 'Chevrolet', modelo: 'Onix Plus', ano: 2024, cor: 'Vermelho', preco: 89900, km: 8500, cambio: 'Automático', combustivel: 'Flex', condicao: 'Seminovo', imagem: '🚗' },
            { id: 5, marca: 'Hyundai', modelo: 'HB20', ano: 2025, cor: 'Azul', preco: 79900, km: 0, cambio: 'Manual', combustivel: 'Flex', condicao: 'Novo', imagem: '🚗' },
            { id: 6, marca: 'Jeep', modelo: 'Compass', ano: 2024, cor: 'Cinza', preco: 179900, km: 15000, cambio: 'Automático', combustivel: 'Diesel', condicao: 'Seminovo', imagem: '🚙' }
        ];
    }

    _seedClients() {
        return [
            { id: 1, nome: 'João Silva', cpf: '123.456.789-00', telefone: '(11) 99999-1111', email: 'joao@email.com', cidade: 'São Paulo', renda: 8500 },
            { id: 2, nome: 'Maria Santos', cpf: '987.654.321-00', telefone: '(21) 98888-2222', email: 'maria@email.com', cidade: 'Rio de Janeiro', renda: 12000 },
            { id: 3, nome: 'Pedro Oliveira', cpf: '456.789.123-00', telefone: '(31) 97777-3333', email: 'pedro@email.com', cidade: 'Belo Horizonte', renda: 6500 }
        ];
    }

    _seedFinance() {
        return [
            { id: 1, nome: 'Banco Itaú', taxa: 1.49, prazo: 60, entrada: 20, avaliacao: 4.8, icone: '🏦' },
            { id: 2, nome: 'BV Financeira', taxa: 1.29, prazo: 72, entrada: 15, avaliacao: 4.5, icone: '🏛️' },
            { id: 3, nome: 'Santander', taxa: 1.59, prazo: 60, entrada: 20, avaliacao: 4.3, icone: '🏢' },
            { id: 4, nome: 'Bradesco', taxa: 1.39, prazo: 48, entrada: 25, avaliacao: 4.6, icone: '🏗️' }
        ];
    }
}

export const db = new Database();