// ─────────────────────────
// dshboard.js – Painel de Controle via API
// (nome mantido igual ao original)
// ─────────────────────────

async function updateDashboard() {
    try {
        const res  = await fetch('/api/dashboard');
        const data = await res.json();

        document.getElementById('total-sales').innerText    = `R$ ${parseFloat(data.total_vendas).toFixed(2)}`;
        document.getElementById('total-products').innerText = data.total_produtos;
        document.getElementById('total-stock').innerText    = data.total_estoque;
        document.getElementById('top-product').innerText    = data.top_product || '-';
    } catch (err) {
        console.error('[dashboard]', err);
    }
}

window.updateDashboard = updateDashboard;
