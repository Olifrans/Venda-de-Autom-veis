/**
 * FilterService.js - Lógica de Filtros
 */
import { VehicleRepository } from '../data/repositories/VehicleRepo.js';

export class FilterService {
    static DEFAULTS = {
        brand: '', condition: '',
        minPrice: 0, maxPrice: Infinity,
        minYear: 1900, maxYear: new Date().getFullYear() + 1,
        sortBy: 'preco', sortOrder: 'asc'
    };

    static apply(filters = {}) {
        const criteria = { ...this.DEFAULTS, ...filters };
        let results = VehicleRepository.all();

        if (criteria.brand) results = results.filter(v => v.marca === criteria.brand);
        if (criteria.condition) results = results.filter(v => v.condicao === criteria.condition);
        results = results.filter(v => v.preco >= criteria.minPrice && v.preco <= criteria.maxPrice);
        results = results.filter(v => v.ano >= criteria.minYear && v.ano <= criteria.maxYear);

        results.sort((a, b) => {
            const aVal = a[criteria.sortBy], bVal = b[criteria.sortBy];
            const mod = criteria.sortOrder === 'asc' ? 1 : -1;
            return aVal > bVal ? mod : -mod;
        });
        return results;
    }

    static getAvailableBrands() {
        return [...new Set(VehicleRepository.all().map(v => v.marca))].sort();
    }

    static getPriceRange() {
        const prices = VehicleRepository.all().map(v => v.preco);
        return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : { min: 0, max: 0 };
    }

    static getYearRange() {
        const years = VehicleRepository.all().map(v => v.ano);
        return years.length ? { min: Math.min(...years), max: Math.max(...years) } : { min: 2020, max: 2026 };
    }

    static reset() { return { ...this.DEFAULTS }; }
}