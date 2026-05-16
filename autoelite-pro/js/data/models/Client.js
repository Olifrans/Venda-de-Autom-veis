/**
 * Client.js - Model de Cliente
 */
export class Client {
    constructor(data = {}) {
        this.id = data.id || null;
        this.nome = data.nome || '';
        this.cpf = data.cpf || '';
        this.telefone = data.telefone || '';
        this.email = data.email || '';
        this.cidade = data.cidade || '';
        this.renda = data.renda || 0;
        this.createdAt = data.createdAt || null;
        this.updatedAt = data.updatedAt || null;
    }

    validate() {
        const errors = [];
        if (!this.nome.trim()) errors.push('Nome é obrigatório');
        if (!this.cpf.trim()) errors.push('CPF é obrigatório');
        if (!this.email.trim() || !this.email.includes('@')) errors.push('E-mail inválido');
        return { isValid: errors.length === 0, errors };
    }

    get formattedCpf() {
        return this.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }

    get formattedPhone() {
        const d = this.telefone.replace(/\D/g, '');
        if (d.length === 11) return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
        return this.telefone;
    }

    toJSON() {
        return {
            id: this.id, nome: this.nome, cpf: this.cpf, telefone: this.telefone,
            email: this.email, cidade: this.cidade, renda: this.renda,
            createdAt: this.createdAt, updatedAt: this.updatedAt
        };
    }

    static fromJSON(json) { return new Client(json); }
}