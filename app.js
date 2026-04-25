const API_URL = 'https://fashionapp-backend-orzu.onrender.com/api/entries';

const form = document.getElementById('product-form');
const productId = document.getElementById('product-id');
const title = document.getElementById('title');
const category = document.getElementById('category');
const description = document.getElementById('description');
const price = document.getElementById('price');
const sizeSelect = document.getElementById('size');
const productsList = document.getElementById('products-list');
const message = document.getElementById('message');
const cancelEdit = document.getElementById('cancel-edit');
const formTitle = document.getElementById('form-title');
const reloadBtn = document.getElementById('reload-btn');

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? 'red' : 'green';

  setTimeout(() => {
    message.textContent = '';
  }, 3000);
}

function clearForm() {
  form.reset();
  productId.value = '';
  formTitle.textContent = 'Novo Produto';
  cancelEdit.classList.add('hidden');
  sizeSelect.innerHTML = '<option value="">Selecione a categoria primeiro</option>';
}

async function loadProducts() {
  try {
    const response = await fetch(API_URL);
    const products = await response.json();

    productsList.innerHTML = products.map(p => `
      <div class="product-item">
        <h3>${p.title}</h3>
        <p><strong>${p.category}</strong> - Tam: ${p.size}</p>
        <p>R$ ${p.price.toFixed(2)}</p>
        <p>${p.description}</p>
        <small>${new Date(p.happenedAt).toLocaleString()}</small><br>
        <button onclick="editProduct('${p._id}')">Editar</button>
        <button onclick="deleteProduct('${p._id}')">Excluir</button>
      </div>
    `).join('');

  } catch (e) {
    showMessage('Erro ao carregar produtos', true);
  }
}

window.editProduct = async (id) => {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    const p = await response.json();

    productId.value = p._id;
    title.value = p.title;
    category.value = p.category;

    updateSizes();
    sizeSelect.value = p.size;

    price.value = p.price;
    description.value = p.description;

    // Preenche o campo de data se existir no HTML
    const happenedAtInput = document.getElementById('happenedAt');
    if (happenedAtInput && p.happenedAt) {
      const date = new Date(p.happenedAt);
      happenedAtInput.value = date.toISOString().slice(0, 16);
    }

    formTitle.textContent = 'Editar Produto';
    cancelEdit.classList.remove('hidden');

  } catch (e) {
    showMessage('Erro ao carregar produto', true);
  }
};

window.deleteProduct = async (id) => {
  if (confirm('Tem certeza que deseja excluir?')) {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      showMessage('Produto excluído com sucesso');
      loadProducts();
    } catch {
      showMessage('Erro ao excluir produto', true);
    }
  }
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Usa a data do campo se preenchida, senão usa a data atual
  const happenedAtInput = document.getElementById('happenedAt');
  const happenedAt = happenedAtInput && happenedAtInput.value
    ? new Date(happenedAtInput.value)
    : new Date();

  const data = {
    title: title.value.trim(),
    description: description.value.trim(),
    category: category.value,
    size: sizeSelect.value,
    price: parseFloat(price.value),
    happenedAt
  };

  const id = productId.value;

  try {
    await fetch(id ? `${API_URL}/${id}` : API_URL, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    showMessage(id ? 'Produto atualizado!' : 'Produto criado!');
    clearForm();
    loadProducts();

  } catch (e) {
    showMessage('Erro ao salvar produto', true);
  }
});

const sizeOptions = {
  'Camisetas': ['PP', 'P', 'M', 'G', 'GG'],
  'Vestidos': ['PP', 'P', 'M', 'G', 'GG'],
  'Jaquetas': ['PP', 'P', 'M', 'G', 'GG'],
  'Calças': ['32', '34', '36', '38', '40', '42', '44'],
  'Sapatos': ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44'],
  'Acessórios': ['Único']
};

function updateSizes() {
  const options = sizeOptions[category.value] || [];

  sizeSelect.innerHTML = '<option value="">Selecione</option>';

  options.forEach(size => {
    const option = document.createElement('option');
    option.value = size;
    option.textContent = size;
    sizeSelect.appendChild(option);
  });
}

category.addEventListener('change', updateSizes);
cancelEdit.addEventListener('click', clearForm);
reloadBtn.addEventListener('click', loadProducts);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./service-worker.js');
}

loadProducts();