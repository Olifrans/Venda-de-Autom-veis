/**
 * ClientRepo.js - Repositório de Clientes
 */
import { db } from '../Database.js';
import { Client } from '../models/Client.js';

export class ClientRepository {
    static COLLECTION = 'clients';

    static all() { return db.get(this.COLLECTION).map(d => Client.fromJSON(d)); }
    static find(id) {
        const data = db.read(this.COLLECTION, id);
        return data ? Client.fromJSON(data) : null;
    }
    static search(query) {
        return db.search(this.COLLECTION, query, ['nome', 'email', 'cidade'])
            .map(d => Client.fromJSON(d));
    }
    static create(data) {
        const client = new Client(data);
        const { isValid, errors } = client.validate();
        if (!isValid) throw new Error(errors.join(', '));
        return Client.fromJSON(db.create(this.COLLECTION, client.toJSON()));
    }
    static update(id, updates) {
        const existing = this.find(id);
        if (!existing) return null;
        const updated = new Client({ ...existing.toJSON(), ...updates });
        const { isValid, errors } = updated.validate();
        if (!isValid) throw new Error(errors.join(', '));
        const result = db.update(this.COLLECTION, id, updated.toJSON());
        return result ? Client.fromJSON(result) : null;
    }
    static delete(id) { return db.delete(this.COLLECTION, id); }
    static undo() { return db.undo(this.COLLECTION); }
}