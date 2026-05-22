// ─────────────────────────
// search.js – Consultas e Histórico via API
// ─────────────────────────

const searchInput         = document.getElementById('search-input');
const salesHistoryTableBody = document.querySelector('#sales-history-table tbody');

let _allSales = [];  // Cache local para filtragem

async function updateSearch() {
    _allSales = await DB.getData('sales');
    renderSalesHistory(_allSales);
}

function renderSalesHistory(salesList) {
    salesHistoryTableBody.innerHTML = '';
    if (salesList.length === 0) {
        salesHistoryTableBody.innerHTML = '<tr><td colspan="5">Nenhum resultado encontrado.</td></tr>';
        return;
    }
    salesList.forEach(s => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${s.data}</td>
            <td>${s.cliente_nome}</td>
            <td>${s.produto_nome}</td>
            <td>${s.quantidade}</td>
            <td>R$ ${parseFloat(s.total).toFixed(2)}</td>
        `;
        salesHistoryTableBody.appendChild(tr);
    });
}

searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();

    if (!term) {
        renderSalesHistory(_allSales);
        return;
    }

    const filtered = _allSales.filter(s =>
        s.cliente_nome.toLowerCase().includes(term) ||
        s.produto_nome.toLowerCase().includes(term) ||
        s.data.toLowerCase().includes(term)
    );
    renderSalesHistory(filtered);
});

window.updateSearch = updateSearch;
