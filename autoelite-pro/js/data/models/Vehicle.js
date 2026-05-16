/**
 * Vehicle.js - Model de Veículo
 */
export class Vehicle {
    constructor(data = {}) {
        this.id = data.id || null;
        this.marca = data.marca || '';
        this.modelo = data.modelo || '';
        this.ano = data.ano || new Date().getFullYear();
        this.cor = data.cor || '';
        this.preco = data.preco || 0;
        this.km = data.km || 0;
        this.cambio = data.cambio || 'Automático';
        this.combustivel = data.combustivel || 'Flex';
        this.condicao = data.condicao || 'Novo';
        this.imagem = data.imagem || '🚗';
        this.createdAt = data.createdAt || null;
        this.updatedAt = data.updatedAt || null;
    }

    validate() {
        const errors = [];
        if (!this.marca.trim()) errors.push('Marca é obrigatória');
        if (!this.modelo.trim()) errors.push('Modelo é obrigatório');
        if (!this.preco || this.preco <= 0) errors.push('Preço inválido');
        if (this.ano < 1900 || this.ano > new Date().getFullYear() + 1) {
            errors.push('Ano inválido');
        }
        return { isValid: errors.length === 0, errors };
    }

    get displayName() { return `${this.marca} ${this.modelo}`; }
    
    get formattedPrice() {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(this.preco);
    }
    
    get formattedKm() {
        return this.km === 0 ? '0 km' : `${this.km.toLocaleString('pt-BR')} km`;
    }
    
    get badgeClass() { return this.condicao === 'Novo' ? 'badge-new' : 'badge-used'; }

    toJSON() {
        return {
            id: this.id, marca: this.marca, modelo: this.modelo, ano: this.ano,
            cor: this.cor, preco: this.preco, km: this.km, cambio: this.cambio,
            combustivel: this.combustivel, condicao: this.condicao, imagem: this.imagem,
            createdAt: this.createdAt, updatedAt: this.updatedAt
        };
    }

    static fromJSON(json) { return new Vehicle(json); }
}