/**
 * FinanceService.js - Cálculos Financeiros
 */
export class FinanceService {
    static calculateInstallment({ principal, rate, periods }) {
        const i = rate / 100;
        if (i === 0) return principal / periods;
        const factor = Math.pow(1 + i, periods);
        return Math.round((principal * (i * factor) / (factor - 1)) * 100) / 100;
    }

    static simulate({ vehicleId, financeId, entryPercent, periods }) {
        const VehicleRepo = (await import('../data/repositories/VehicleRepo.js')).VehicleRepository;
        const vehicle = VehicleRepo.find(vehicleId);
        if (!vehicle) throw new Error('Veículo não encontrado');

        const finance = this._getFinance(financeId);
        const entryValue = vehicle.preco * (entryPercent / 100);
        const financedValue = vehicle.preco - entryValue;
        const p = periods || finance.prazo;
        const installment = this.calculateInstallment({ principal: financedValue, rate: finance.taxa, periods: p });
        const totalPaid = entryValue + (installment * p);

        return {
            vehicle: { name: vehicle.displayName, price: vehicle.preco },
            finance: { name: finance.nome, rate: finance.taxa },
            simulation: {
                entryPercent, entryValue, financedValue,
                periods: p, installment, totalPaid,
                totalInterest: totalPaid - vehicle.preco,
                effectiveRate: (((totalPaid - vehicle.preco) / vehicle.preco) * 100).toFixed(2)
            }
        };
    }

    static _getFinance(id) {
        const FinanceRepo = (await import('../data/repositories/FinanceRepo.js')).FinanceRepository;
        const finance = FinanceRepo.find(id);
        return finance || { nome: 'Padrão', taxa: 1.49, prazo: 60, entrada: 20 };
    }

    static getBestOption(vehiclePrice) {
        return { financeId: 2, recommendedEntry: 15, recommendedPeriods: 48 };
    }
}