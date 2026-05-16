/**
 * Renderer.js - Motor de Renderização
 */
export class Renderer {
    static vehicleCard(vehicle, onClick = null) {
        const card = document.createElement('article');
        card.className = `vehicle-card ${onClick ? 'clickable' : ''}`;
        card.dataset.id = vehicle.id;
        card.innerHTML = `
            <span class="badge ${vehicle.badgeClass}">${vehicle.condicao}</span>
            <div class="vehicle-image">${vehicle.imagem}</div>
            <div class="vehicle-info">
                <h3>${vehicle.displayName}</h3>
                <div class="vehicle-specs">
                    <span class="spec">📅 ${vehicle.ano}</span>
                    <span class="spec">🎨 ${vehicle.cor}</span>
                    <span class="spec">📏 ${vehicle.formattedKm}</span>
                    <span class="spec">⚙️ ${vehicle.cambio}</span>
                </div>
                <div class="vehicle-price">
                    <div class="price">${vehicle.formattedPrice} <small>à vista</small></div>
                    <button class="btn-details">Ver Mais</button>
                </div>
            </div>
        `;
        if (onClick) {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.btn-details')) onClick(vehicle);
            });
            card.querySelector('.btn-details').onclick = (e) => { e.stopPropagation(); onClick(vehicle); };
        }
        return card;
    }

    static vehicleGrid(vehicles, containerId, onClick = null) {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = vehicles.length === 0 
            ? `<div class="empty-state"><div class="icon">🚗</div><p>Nenhum veículo encontrado</p></div>`
            : '';
        vehicles.forEach(v => container.appendChild(this.vehicleCard(v, onClick)));
    }

    static dashboardStats(stats) {
        return `
            <div class="dashboard-stats">
                <div class="stat-card">
                    <div class="stat-value">${stats.total}</div>
                    <div class="stat-label">Veículos</div>
                    <div class="mini-chart" style="width:${Math.min(stats.total*10,100)}%"></div>
                </div>
                <div class="stat-card success">
                    <div class="stat-value">${stats.clients||0}</div>
                    <div class="stat-label">Clientes</div>
                    <div class="mini-chart" style="width:80%"></div>
                </div>
                <div class="stat-card warning">
                    <div class="stat-value">R$ ${(stats.totalValue/1e6).toFixed(1)}M</div>
                    <div class="stat-label">Estoque</div>
                    <div class="mini-chart" style="width:${Math.min((stats.totalValue/2e6)*100,100)}%"></div>
                </div>
            </div>`;
    }

    static show(el) { el.style.display = el.dataset.display || 'flex'; }
    static hide(el) { el.dataset.display = el.style.display; el.style.display = 'none'; }
    static toggle(el, cond) { cond ? this.show(el) : this.hide(el); }
    static setText(sel, txt) { const el = document.querySelector(sel); if (el) el.textContent = txt; }
    static setHTML(sel, html) { const el = document.querySelector(sel); if (el) el.innerHTML = html; }
}