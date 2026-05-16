/**
 * Finance.js - Model de Financeira
 */
export class Finance {
    constructor(data = {}) {
        this.id = data.id || null;
        this.nome = data.nome || '';
        this.taxa = data.taxa || 0;
        this.prazo = data.prazo || 60;
        this.entrada = data.entrada || 20;
        this.avaliacao = data.avaliacao || 0;
        this.icone = data.icone || '🏦';
        this.ativo = data.ativo ?? true;
        this.createdAt = data.createdAt || null;
        this.updatedAt = data.updatedAt || null;
    }

    validate() {
        const errors = [];
        if (!this.nome.trim()) errors.push('Nome é obrigatório');
        if (this.taxa <= 0) errors.push('Taxa deve ser maior que zero');
        if (this.prazo < 12 || this.prazo > 84) errors.push('Prazo entre 12 e 84 meses');
        return { isValid: errors.length === 0, errors };
    }

    get formattedRate() { return `${this.taxa}% a.m.`; }
    get formattedEntry() { return `${this.entrada}%`; }

    toJSON() {
        return {
            id: this.id, nome: this.nome, taxa: this.taxa, prazo: this.prazo,
            entrada: this.entrada, avaliacao: this.avaliacao, icone: this.icone,
            ativo: this.ativo, createdAt: this.createdAt, updatedAt: this.updatedAt
        };
    }

    static fromJSON(json) { return new Finance(json); }
}