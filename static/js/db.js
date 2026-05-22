// ─────────────────────────────────────────────────────────────
// db.js – Camada de acesso a dados via API REST (Flask + SQLite)
// Mantém a mesma interface pública usada pelos demais scripts:
//   DB.getData(key)   → retorna Promise<array>
//   DB.setData()      → não utilizado (operações feitas diretamente)
//   DB.generateId()   → não utilizado (IDs gerados pelo banco)
// As funções de CRUD foram movidas para esta camada e são
// expostas globalmente para compatibilidade com os outros scripts.
// ─────────────────────────────────────────────────────────────

const DB = {
    // Busca dados via API. key = 'products' | 'clients' | 'sales'
    async getData(key) {
        const map = { products: 'produtos', clients: 'clientes', sales: 'vendas' };
        const endpoint = map[key] || key;
        try {
            const res = await fetch(`/api/${endpoint}`);
            if (!res.ok) throw new Error(`Erro ao buscar ${endpoint}`);
            return await res.json();
        } catch (err) {
            console.error('[DB.getData]', err);
            return [];
        }
    },

    // Compatibilidade – não é mais necessário, mas evita quebrar chamadas antigas
    setData() {},
    generateId() { return null; }
};

window.DB = DB;
