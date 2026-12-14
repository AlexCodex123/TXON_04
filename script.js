const grid = document.getElementById("grid");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");
const categoriesBox = document.getElementById("categories");
const resultCount = document.getElementById("result-count");
const modal = document.getElementById("modal");

// State: the current filter settings
let activeCategory = "All";

const formatPrice = (n) => "₦" + n.toLocaleString("en-NG");

// ---- Category buttons built from the data itself ----
function renderCategories() {
  const names = ["All", ...new Set(products.map((p) => p.category))]; // Set removes duplicates
  categoriesBox.innerHTML = "";
  names.forEach((name) => {
    const btn = document.createElement("button");
    btn.textContent = name;
    btn.className = name === activeCategory ? "active" : "";
    btn.addEventListener("click", () => {
      activeCategory = name;
      renderCategories();
      renderProducts();
    });
    categoriesBox.appendChild(btn);
  });
}

// ---- Apply search + category + sort, then draw cards ----
function getVisibleProducts() {
  const term = searchInput.value.trim().toLowerCase();

  let list = products
    .filter((p) => activeCategory === "All" || p.category === activeCategory)
    .filter((p) => p.name.toLowerCase().includes(term));

  if (sortSelect.value === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (sortSelect.value === "high") list = [...list].sort((a, b) => b.price - a.price);
  return list;
}

function renderProducts() {
  const list = getVisibleProducts();
  resultCount.textContent = `${list.length} product${list.length === 1 ? "" : "s"} found`;

  if (list.length === 0) {
    grid.innerHTML = '<p class="empty">No products match your search. Try a different word or category.</p>';
    return;
  }

  grid.innerHTML = list
    .map(
      (p) => `
      <article class="card" data-id="${p.id}" tabindex="0">
        <div class="thumb">${p.name.charAt(0)}</div>
        <h3>${p.name}</h3>
        <p class="tag">${p.category}</p>
        <p class="price">${formatPrice(p.price)}</p>
      </article>`
    )
    .join("");
}

// ---- Modal ----
function openModal(id) {
  const p = products.find((item) => item.id === id);
  document.getElementById("modal-title").textContent = p.name;
  document.getElementById("modal-category").textContent = p.category;
  document.getElementById("modal-desc").textContent = p.description;
  document.getElementById("modal-price").textContent = formatPrice(p.price);
  modal.classList.remove("hidden");
}
const closeModal = () => modal.classList.add("hidden");

// ---- Events ----
searchInput.addEventListener("input", renderProducts); // fires on every keystroke
sortSelect.addEventListener("change", renderProducts);

// Event delegation: one listener on the grid handles every card
grid.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (card) openModal(Number(card.dataset.id));
});
grid.addEventListener("keydown", (e) => {
  const card = e.target.closest(".card");
  if (card && e.key === "Enter") openModal(Number(card.dataset.id));
});
document.getElementById("modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

renderCategories();
renderProducts();
