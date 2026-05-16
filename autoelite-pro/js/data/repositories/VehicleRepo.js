/**
 * VehicleRepo.js - Repositório de Veículos
 */
import { db } from '../Database.js';
import { Vehicle } from '../models/Vehicle.js';

export class VehicleRepository {
    static COLLECTION = 'vehicles';

    static all() {
        return db.get(this.COLLECTION).map(d => Vehicle.fromJSON(d));
    }

    static find(id) {
        const data = db.read(this.COLLECTION, id);
        return data ? Vehicle.fromJSON(data) : null;
    }

    static search(query) {
        return db.search(this.COLLECTION, query, ['marca', 'modelo', 'cor'])
            .map(d => Vehicle.fromJSON(d));
    }

    static filter(criteria) {
        return db.filter(this.COLLECTION, criteria).map(d => Vehicle.fromJSON(d));
    }

    static create(data) {
        const vehicle = new Vehicle(data);
        const { isValid, errors } = vehicle.validate();
        if (!isValid) throw new Error(errors.join(', '));
        return Vehicle.fromJSON(db.create(this.COLLECTION, vehicle.toJSON()));
    }

    static update(id, updates) {
        const existing = this.find(id);
        if (!existing) return null;
        const updated = new Vehicle({ ...existing.toJSON(), ...updates });
        const { isValid, errors } = updated.validate();
        if (!isValid) throw new Error(errors.join(', '));
        const result = db.update(this.COLLECTION, id, updated.toJSON());
        return result ? Vehicle.fromJSON(result) : null;
    }

    static delete(id) { return db.delete(this.COLLECTION, id); }
    static undo() { return db.undo(this.COLLECTION); }

    static getStats() {
        const vehicles = this.all();
        const totalValue = vehicles.reduce((sum, v) => sum + v.preco, 0);
        const byCondition = vehicles.reduce((acc, v) => {
            acc[v.condicao] = (acc[v.condicao] || 0) + 1;
            return acc;
        }, {});
        return {
            total: vehicles.length,
            totalValue,
            byCondition,
            avgPrice: vehicles.length > 0 ? totalValue / vehicles.length : 0
        };
    }
}