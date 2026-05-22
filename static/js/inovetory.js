// ─────────────────────────
// inovetory.js – Controle de Estoque via API
// (nome mantido igual ao original)
// ─────────────────────────

const inventoryTableBody = document.querySelector('#inventory-table tbody');

async function updateInventory() {
    const products = await DB.getData('products');
    inventoryTableBody.innerHTML = '';

    products.forEach(p => {
        const tr  = document.createElement('tr');
        const isLow = parseInt(p.quantidade) <= 5;
        tr.innerHTML = `
            <td>${p.nome}</td>
            <td class="${isLow ? 'alert-low-stock' : ''}">${p.quantidade}</td>
            <td>${isLow ? '⚠️ Estoque Baixo' : '✅ Normal'}</td>
        `;
        inventoryTableBody.appendChild(tr);
    });
}

window.updateInventory = updateInventory;
