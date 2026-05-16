/**
 * FinanceRepo.js - Repositório de Financeiras
 */
import { db } from '../Database.js';
import { Finance } from '../models/Finance.js';

export class FinanceRepository {
    static COLLECTION = 'finance';

    static all() { return db.get(this.COLLECTION).map(d => Finance.fromJSON(d)); }
    static find(id) {
        const data = db.read(this.COLLECTION, id);
        return data ? Finance.fromJSON(data) : null;
    }
    static search(query) {
        return db.search(this.COLLECTION, query, ['nome'])
            .map(d => Finance.fromJSON(d));
    }
    static create(data) {
        const finance = new Finance(data);
        const { isValid, errors } = finance.validate();
        if (!isValid) throw new Error(errors.join(', '));
        return Finance.fromJSON(db.create(this.COLLECTION, finance.toJSON()));
    }
    static update(id, updates) {
        const existing = this.find(id);
        if (!existing) return null;
        const updated = new Finance({ ...existing.toJSON(), ...updates });
        const { isValid, errors } = updated.validate();
        if (!isValid) throw new Error(errors.join(', '));
        const result = db.update(this.COLLECTION, id, updated.toJSON());
        return result ? Finance.fromJSON(result) : null;
    }
    static delete(id) { return db.delete(this.COLLECTION, id); }
    static undo() { return db.undo(this.COLLECTION); }
}