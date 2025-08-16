const searchInput = document.getElementById("searchInput");
const depositFilter = document.getElementById("depositFilter");

// Filtrado por nombre y categoría
function filterTable() {
  const searchValue = searchInput.value.toLowerCase();
  const selectedDeposit = depositFilter.value;

  const rows = document.querySelectorAll("#productTable tbody tr");

  rows.forEach(row => {
    const name = row.dataset.name?.toLowerCase() || "";
    const deposito = row.dataset.deposito;

    const matchesSearch = name.includes(searchValue);
    const matchesDeposit = selectedDeposit === "all" || deposito === selectedDeposit;

    row.style.display = matchesSearch && matchesDeposit ? "" : "none";
  });
}

searchInput.addEventListener("input", filterTable);
depositFilter.addEventListener("change", filterTable);

// Solo un checkbox activo
function bindCheckboxSelection() {
  document.querySelectorAll(".select-product").forEach(checkbox => {
    checkbox.addEventListener("change", function () {
      if (this.checked) {
        document.querySelectorAll(".select-product").forEach(cb => {
          if (cb !== this) cb.checked = false;
        });
      }
    });
  });
}

// ====================== USUARIOS ======================

function openUserForm() {
  document.getElementById("userModal").style.display = "block";
}

function closeUserForm() {
  document.getElementById("userModal").style.display = "none";
}

function createUser(event) {
  event.preventDefault();

  const name = document.getElementById("username").value;
  const password = document.getElementById("userpass").value;
  const admin = document.getElementById("userrole").value === "admin" ? 1 : 0;

  fetch("http://localhost:8080/user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, password, admin })
  })
    .then(response => {
      if (response.ok) {
        alert("Usuario creado correctamente");
        closeUserForm();
      } else {
        alert("Error al crear usuario");
      }
    });
}

function openModify() {
  const email = prompt("Introduce el correo del usuario a modificar:");

  if (!email || email.trim() === "") {
    alert("Debes introducir un correo válido.");
    return;
  }

  fetch(`http://localhost:8080/user/name?name=${encodeURIComponent(email)}`)
    .then(res => {
      if (!res.ok) throw new Error("Usuario no encontrado");
      return res.json();
    })
    .then(user => {
      document.getElementById("modUsername").value = user.name;
      document.getElementById("modPassword").value = user.password;
      document.getElementById("modRole").value = user.admin ? "admin" : "user";
      document.getElementById("modActive").value = user.active ? "true" : "false";
      document.getElementById("modifyUserModal").style.display = "block";
    })
    .catch(err => alert("Error: " + err.message));
}

function closeModifyUserForm() {
  document.getElementById("modifyUserModal").style.display = "none";
}

function updateUser(event) {
  event.preventDefault();

  const name = document.getElementById("modUsername").value;

  const updatedUser = {
    name: name,
    password: document.getElementById("modPassword").value,
    admin: document.getElementById("modRole").value === "admin",
    active: document.getElementById("modActive").value === "true"
  };

  fetch(`http://localhost:8080/user/updateUser/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedUser)
  })
    .then(res => {
      if (res.ok) {
        alert("Usuario actualizado correctamente.");
        closeModifyUserForm();
      } else {
        throw new Error("Error al actualizar el usuario.");
      }
    })
    .catch(err => alert("Error: " + err.message));
}

// ====================== PRODUCTOS ======================

function openCreateProductForm() {
  document.getElementById("createProductModal").style.display = "block";
}

function closeCreateProductForm() {
  document.getElementById("createProductModal").style.display = "none";
}

function createProduct(event) {
  event.preventDefault();

  const product = {
    id: parseInt(document.getElementById("newProductId").value),
    name: document.getElementById("newProductName").value,
    category: document.getElementById("newProductCategory").value,
    stock: parseInt(document.getElementById("newProductStock").value),
    capacity: parseInt(document.getElementById("newProductCapacity").value),
    document: document.getElementById("newProductDocument").value,
    inProduction: document.getElementById("newProductinProduction").value === "true"
  };

  fetch("http://localhost:8080/products/newProduct", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product)
  })
    .then(response => {
      if (response.ok) {
        alert("Producto creado correctamente");
        closeCreateProductForm();
        loadProducts();
        loadCategories();
      } else {
        return response.text().then(text => { throw new Error(text); });
      }
    })
    .catch(err => alert("Error al crear producto: " + err.message));
}

function openModifyProductForm() {
  const selectedRow = document.querySelector('input.select-product:checked');
  if (!selectedRow) return alert("Selecciona un producto para modificar.");

  const row = selectedRow.closest("tr");
  const id = row.cells[1].textContent;

  fetch(`http://localhost:8080/products/${id}`)
    .then(res => res.json())
    .then(product => {
      document.getElementById("modProductId").value = product.id;
      document.getElementById("modProductName").value = product.name;
      document.getElementById("modProductCategory").value = product.category;
      document.getElementById("modProductStock").value = product.stock;
      document.getElementById("modProductCapacity").value = product.capacity;
      document.getElementById("modProductDocument").value = product.document;
      document.getElementById("modProductinProduction").value = String(product.inProduction);

      document.getElementById("modifyProductModal").style.display = "block";
    })
    .catch(err => alert("Error al cargar el producto: " + err.message));
}


function closeModifyProductForm() {
  document.getElementById("modifyProductModal").style.display = "none";
}

function updateProduct(event) {
  event.preventDefault();

  const id = document.getElementById("modProductId").value;

  const updatedProduct = {
    id: parseInt(id),
    name: document.getElementById("modProductName").value,
    category: document.getElementById("modProductCategory").value,
    stock: parseInt(document.getElementById("modProductStock").value),
    capacity: parseInt(document.getElementById("modProductCapacity").value),
    document: document.getElementById("modProductDocument").value,
    inProduction: document.getElementById("modProductinProduction").value === "true"
  };

  fetch(`http://localhost:8080/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedProduct)
  })
    .then(response => {
      if (response.ok) {
        alert("Producto actualizado correctamente.");
        closeModifyProductForm();
        loadProducts();
        loadCategories();
      } else {
        return response.text().then(text => { throw new Error(text); });
      }
    })
    .catch(err => alert("Error al actualizar: " + err.message));
}


function deleteProductById() {
  const selectedRow = document.querySelector('input.select-product:checked');
  if (!selectedRow) return alert("Selecciona un producto para eliminar.");

  const row = selectedRow.closest("tr");
  const id = row.cells[1].textContent;

  if (!confirm(`¿Estás seguro de que deseas eliminar el producto con ID ${id}?`)) return;

  fetch(`http://localhost:8080/products/${id}`, { method: "DELETE" })
    .then(response => {
      if (response.ok) {
        alert("Producto eliminado correctamente.");
        loadProducts();
        loadCategories();
      } else {
        alert("No se encontró el producto o no se pudo eliminar.");
      }
    })
    .catch(err => {
      console.error("Error al eliminar el producto:", err);
      alert("Ocurrió un error al intentar eliminar el producto.");
    });
}

// ====================== CARGA DINÁMICA ======================

function loadProducts() {
  fetch("http://localhost:8080/products")
    .then(response => response.json())
    .then(products => {
      const tbody = document.getElementById("productTableBody");
      tbody.innerHTML = "";

      products.forEach(product => {
        const row = document.createElement("tr");
        row.dataset.name = product.name;
        row.dataset.deposito = product.category;

        row.innerHTML = `
  <td><input type="checkbox" class="select-product" /></td>
  <td>${product.id}</td>
  <td>${product.name}</td>
  <td>${product.category}</td>
  <td>${product.capacity}</td>
  <td>${product.stock}</td>
<td>${product.inProduction ? "Sí" : "No"}</td>

  
  <td>
  <a href="${product.document}" target="_blank" rel="noopener noreferrer">
    <img src="documento.png" alt="doc" class="icon-doc" />
  </a>
</td>
`;

        tbody.appendChild(row);
      });

      bindCheckboxSelection();
      filterTable(); // Aplica filtros activos al recargar
    })
    .catch(err => {
      console.error("Error al cargar productos:", err);
      alert("Error al cargar los productos desde el servidor.");
    });
}

function loadCategories() {
  fetch("http://localhost:8080/products")
    .then(res => res.json())
    .then(products => {
      const categorySet = new Set();
      products.forEach(p => {
        if (p.category) categorySet.add(p.category);
      });

      const select = document.getElementById("depositFilter");
      select.innerHTML = `<option value="all">Todas</option>`;
      categorySet.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        select.appendChild(option);
      });
    })
    .catch(err => {
      console.error("Error al cargar categorías:", err);
    });
}

function deleteUser() {
  const email = prompt("Introduce el correo del usuario a eliminar:");

  if (!email || email.trim() === "") {
    alert("Debes introducir un correo válido.");
    return;
  }

  const confirmed = confirm(`¿Estás seguro de que deseas eliminar al usuario ${email}?`);

  if (!confirmed) return;

  fetch(`http://localhost:8080/user/deleteUser/${encodeURIComponent(email)}`, {
    method: "DELETE"
  })
    .then(res => {
      if (res.ok) {
        alert("Usuario eliminado correctamente.");
        // Si tienes una función que recargue usuarios o quieres limpiar algo, hazlo aquí
      } else if (res.status === 404) {
        alert("Usuario no encontrado.");
      } else {
        throw new Error("Error al eliminar el usuario.");
      }
    })
    .catch(err => {
      console.error("Error:", err);
      alert("Hubo un problema al eliminar el usuario.");
    });
}
function applyPermissions() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user || Number(user.admin) !== 1) {
    // Oculta botones si no es admin
    document.querySelectorAll(".btn-nuevo, .action-btn").forEach(btn => {
      btn.style.display = "none";
    });
  } else {
    // Muestra botones si es admin
    document.querySelectorAll(".btn-nuevo, .action-btn").forEach(btn => {
      btn.style.display = "inline-block";
    });
  }
}

function logoutUser() {
  localStorage.removeItem("user"); // Elimina la sesión
  window.location.href = "Login.html"; // Redirige al login
}

function checkSession() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) {
    window.location.href = "Login.html";
  }
}

function showWelcomeMessage() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user) {
    const welcome = document.getElementById("welcomeMessage");
    welcome.textContent = `Bienvenido, ${user.name}`;
  }
}


// Inicializar app
window.addEventListener("DOMContentLoaded", () => {
  
  checkSession();
  loadProducts();
  loadCategories();
  applyPermissions();
  showWelcomeMessage();


});