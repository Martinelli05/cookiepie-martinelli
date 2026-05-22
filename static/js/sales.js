// ─────────────────────────
// sales.js – Registrar Vendas via API
// ─────────────────────────

const saleForm      = document.getElementById('sale-form');
const sClientSelect = document.getElementById('s-client');
const sProductSelect= document.getElementById('s-product');

async function updateSales() {
    const [clients, products] = await Promise.all([
        DB.getData('clients'),
        DB.getData('products')
    ]);

    sClientSelect.innerHTML = '<option value="">Selecione um cliente</option>';
    clients.forEach(c => {
        sClientSelect.innerHTML += `<option value="${c.id}">${c.nome}</option>`;
    });

    sProductSelect.innerHTML = '<option value="">Selecione um produto</option>';
    products.forEach(p => {
        sProductSelect.innerHTML += `<option value="${p.id}">${p.nome} (R$ ${parseFloat(p.preco).toFixed(2)})</option>`;
    });
}

saleForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cliente_id = sClientSelect.value;
    const produto_id = sProductSelect.value;
    const quantidade = parseInt(document.getElementById('s-qty').value);

    if (!cliente_id || !produto_id || !quantidade) {
        alert('Preencha todos os campos da venda.');
        return;
    }

    try {
        const res = await fetch('/api/vendas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cliente_id, produto_id, quantidade })
        });

        const data = await res.json();

        if (data.ok) {
            saleForm.reset();
            alert(`Venda realizada com sucesso!\nTotal: R$ ${parseFloat(data.total).toFixed(2)}`);
            if (typeof window.updateDashboard === 'function') window.updateDashboard();
        } else {
            alert(data.message || 'Erro ao registrar venda.');
        }
    } catch (err) {
        console.error('[sales]', err);
        alert('Erro ao registrar venda.');
    }
});

window.updateSales = updateSales;
