// ─────────────────────────
// products.js – Gestão de Produtos via API
// ─────────────────────────

const productForm       = document.getElementById('product-form');
const productsTableBody = document.querySelector('#products-table tbody');

async function updateProducts() {
    const products = await DB.getData('products');
    productsTableBody.innerHTML = '';

    products.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.nome}</td>
            <td>R$ ${parseFloat(p.preco).toFixed(2)}</td>
            <td>${p.quantidade}</td>
            <td>${p.categoria}</td>
            <td class="actions-btns">
                <button class="btn btn-sm btn-edit"   onclick="editProduct(${p.id})">Editar</button>
                <button class="btn btn-sm btn-delete" onclick="deleteProduct(${p.id})">Excluir</button>
            </td>
        `;
        productsTableBody.appendChild(tr);
    });
}

productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id       = document.getElementById('product-id').value;
    const nome     = document.getElementById('p-name').value;
    const preco    = document.getElementById('p-price').value;
    const qtd      = document.getElementById('p-qty').value;
    const categoria= document.getElementById('p-category').value;

    if (!nome || !preco || !qtd) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
    }

    const payload = { nome, preco, quantidade: qtd, categoria };

    try {
        if (id) {
            await fetch(`/api/produtos/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            await fetch('/api/produtos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }

        productForm.reset();
        document.getElementById('product-id').value = '';
        await updateProducts();
        alert('Produto salvo com sucesso!');
    } catch (err) {
        console.error('[products]', err);
        alert('Erro ao salvar produto.');
    }
});

window.editProduct = async (id) => {
    const products = await DB.getData('products');
    const p = products.find(item => item.id === id);
    if (p) {
        document.getElementById('product-id').value    = p.id;
        document.getElementById('p-name').value        = p.nome;
        document.getElementById('p-price').value       = p.preco;
        document.getElementById('p-qty').value         = p.quantidade;
        document.getElementById('p-category').value    = p.categoria;
        window.scrollTo(0, 0);
    }
};

window.deleteProduct = async (id) => {
    if (confirm('Deseja realmente excluir este produto?')) {
        try {
            await fetch(`/api/produtos/${id}`, { method: 'DELETE' });
            await updateProducts();
        } catch (err) {
            console.error('[products.delete]', err);
            alert('Erro ao excluir produto.');
        }
    }
};

window.updateProducts = updateProducts;
