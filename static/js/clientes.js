// ─────────────────────────
// clientes.js – Gestão de Clientes via API
// ─────────────────────────

const clientForm       = document.getElementById('client-form');
const clientsTableBody = document.querySelector('#clients-table tbody');

async function updateClients() {
    const clients = await DB.getData('clients');
    clientsTableBody.innerHTML = '';

    clients.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${c.nome}</td>
            <td>${c.contato}</td>
            <td class="actions-btns">
                <button class="btn btn-sm btn-edit"   onclick="editClient(${c.id})">Editar</button>
                <button class="btn btn-sm btn-delete" onclick="deleteClient(${c.id})">Excluir</button>
            </td>
        `;
        clientsTableBody.appendChild(tr);
    });
}

clientForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id      = document.getElementById('client-id').value;
    const nome    = document.getElementById('c-name').value;
    const contato = document.getElementById('c-contact').value;

    if (!nome || !contato) {
        alert('Por favor, preencha todos os campos.');
        return;
    }

    const payload = { nome, contato };

    try {
        if (id) {
            await fetch(`/api/clientes/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            await fetch('/api/clientes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }

        clientForm.reset();
        document.getElementById('client-id').value = '';
        await updateClients();
        alert('Cliente salvo com sucesso!');
    } catch (err) {
        console.error('[clientes]', err);
        alert('Erro ao salvar cliente.');
    }
});

window.editClient = async (id) => {
    const clients = await DB.getData('clients');
    const c = clients.find(item => item.id === id);
    if (c) {
        document.getElementById('client-id').value   = c.id;
        document.getElementById('c-name').value      = c.nome;
        document.getElementById('c-contact').value   = c.contato;
        window.scrollTo(0, 0);
    }
};

window.deleteClient = async (id) => {
    if (confirm('Deseja realmente excluir este cliente?')) {
        try {
            await fetch(`/api/clientes/${id}`, { method: 'DELETE' });
            await updateClients();
        } catch (err) {
            console.error('[clientes.delete]', err);
            alert('Erro ao excluir cliente.');
        }
    }
};

window.updateClients = updateClients;
