/**
 * ChatbotService.js - Lógica do Chatbot
 */
export class ChatbotService {
    constructor() {
        this.context = {};
        this.intents = this._registerIntents();
    }

    _registerIntents() {
        return {
            'saudacao': {
                patterns: ['oi', 'olá', 'ola', 'bom dia', 'boa tarde'],
                handler: () => ({
                    text: 'Olá! 👋 Sou o assistente da AutoElite. Como posso ajudar?',
                    options: [
                        { label: '🚗 Ver veículos', action: 'list_vehicles' },
                        { label: '💰 Simular financiamento', action: 'simulate_finance' }
                    ]
                })
            },
            'list_vehicles': {
                patterns: ['ver veículos', 'estoque', 'carros'],
                handler: async () => {
                    const { VehicleRepository } = await import('../data/repositories/VehicleRepo.js');
                    const vehicles = VehicleRepository.all().slice(0, 3);
                    const list = vehicles.map(v => `• ${v.displayName} - ${v.formattedPrice}`).join('\n');
                    return {
                        text: `🚗 Destaques:\n\n${list}\n\nTemos mais veículos!`,
                        options: [{ label: '🔍 Ver todos', action: 'list_all' }]
                    };
                }
            },
            'simulate_finance': {
                patterns: ['financiamento', 'parcela', 'simular'],
                handler: () => ({
                    text: '💰 Taxas a partir de 1,29% a.m.!\n\nQual veículo te interessa?',
                    options: [
                        { label: '🚗 Corolla Cross', action: 'sim_corolla' },
                        { label: '🚗 Honda Civic', action: 'sim_civic' }
                    ]
                })
            },
            'default': {
                patterns: [],
                handler: (input) => ({
                    text: `Entendi "${input}". 🤔 Posso ajudar com veículos ou financiamento.`,
                    options: [
                        { label: '🚗 Ver veículos', action: 'list_vehicles' },
                        { label: '💰 Financiamento', action: 'simulate_finance' }
                    ]
                })
            }
        };
    }

    async process(input, context = {}) {
        this.context = { ...this.context, ...context };
        const lower = input.toLowerCase().trim();
        const intent = this._matchIntent(lower);
        return await intent.handler(input);
    }

    _matchIntent(input) {
        for (const [name, intent] of Object.entries(this.intents)) {
            if (intent.patterns.some(p => input.includes(p))) {
                return { name, handler: intent.handler };
            }
        }
        return { name: 'default', handler: this.intents.default.handler };
    }

    static async voiceToText() {
        if (!('webkitSpeechRecognition' in window)) {
            throw new Error('Reconhecimento de voz não suportado');
        }
        return new Promise((resolve, reject) => {
            const recognition = new webkitSpeechRecognition();
            recognition.lang = 'pt-BR';
            recognition.interimResults = false;
            recognition.onresult = (e) => resolve(e.results[0][0].transcript);
            recognition.onerror = (e) => reject(e.error);
            recognition.start();
        });
    }
}