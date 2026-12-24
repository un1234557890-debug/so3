const products = [
  { name: "Laptop Air 14", price: 18990000, category: "Laptop", desc: "Mỏng nhẹ · 14 inch", image: "image1.png" },
  { name: "Chuột không dây M2", price: 390000, category: "Phụ kiện", desc: "Pin 12 tháng", image: "image.png" },
  { name: "Bàn phím cơ K87", price: 1290000, category: "Phụ kiện", desc: "Switch tactile", image: "image3.png" },
  { name: "Màn hình View 27", price: 5490000, category: "Màn hình", desc: "2K · 100 Hz", image: "image4.png" },
  { name: "Tai nghe Studio", price: 2190000, category: "Âm thanh", desc: "Chống ồn chủ động", image: "image5.png" },
  { name: "Webcam Full HD", price: 890000, category: "Phụ kiện", desc: "1080p · mic kép", image: "image6.png" }
];

const catalog = document.querySelector("#catalog");
const query = document.querySelector("#query");
const category = document.querySelector("#category");
const sort = document.querySelector("#sort");

let cart;
try {
  const savedCart = JSON.parse(localStorage.getItem("th04-cart") || "[]");
  cart = Array.isArray(savedCart) ? savedCart : [];
} catch {
  cart = [];
}

function money(value) {
  return new Intl.NumberFormat("vi-VN").format(value) + " ₫";
}

function render() {
  const searchText = query.value.trim().toLowerCase();
  const rows = products
    .filter((product) =>
      (category.value === "all" || product.category === category.value) &&
      product.name.toLowerCase().includes(searchText)
    )
    .sort((a, b) => {
      if (sort.value === "low") return a.price - b.price;
      if (sort.value === "high") return b.price - a.price;
      return 0;
    });

  catalog.replaceChildren(...rows.map((product) => {
    const col = document.createElement("div");
    col.className = "col";
    col.innerHTML = `
      <article class="card product-card shadow-sm">
        <img class="product-art card-img-top p-3" src="assets/${product.image}" alt="${product.name}">
        <div class="card-body d-flex flex-column">
          <span class="badge text-bg-primary align-self-start">${product.category}</span>
          <h2 class="h5 mt-2"></h2>
          <p class="text-secondary flex-grow-1">${product.desc}</p>
          <p class="price"></p>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-primary details" type="button">Chi tiết</button>
            <button class="btn btn-primary add" type="button">Thêm vào giỏ</button>
          </div>
        </div>
      </article>`;
    col.querySelector("h2").textContent = product.name;
    col.querySelector(".price").textContent = money(product.price);
    col.querySelector(".details").addEventListener("click", () => showDetail(product));
    col.querySelector(".add").addEventListener("click", () => addToCart(product));
    return col;
  }));

  document.querySelector("#empty").classList.toggle("d-none", rows.length > 0);
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.querySelector("#cartCount").textContent = count;
  document.querySelector("#cartTotal").textContent = money(total);
  localStorage.setItem("th04-cart", JSON.stringify(cart));
}

function addToCart(product) {
  const item = cart.find((entry) => entry.name === product.name);
  if (item) {
    item.quantity += 1;
  } else {
    cart.push({ name: product.name, price: product.price, quantity: 1 });
  }
  updateCart();

  const toastElement = document.querySelector("#cartToast");
  if (window.bootstrap) {
    bootstrap.Toast.getOrCreateInstance(toastElement).show();
  }
}

function showDetail(product) {
  document.querySelector("#detailTitle").textContent = product.name;
  document.querySelector("#detailText").textContent =
    `${product.desc}. Giá: ${money(product.price)}. Danh mục: ${product.category}.`;

  if (window.bootstrap) {
    bootstrap.Modal.getOrCreateInstance(document.querySelector("#detailModal")).show();
  }
}

query.addEventListener("input", render);
category.addEventListener("change", render);
sort.addEventListener("change", render);

document.querySelector("#clearCart").addEventListener("click", () => {
  cart = [];
  updateCart();
});

document.querySelector("#contact").addEventListener("submit", (event) => {
  event.preventDefault();

  const form = event.currentTarget;
  form.classList.add("was-validated");
  if (!form.checkValidity()) return;

  document.querySelector("#formStatus").textContent = "Đã gửi yêu cầu thành công.";
  form.reset();
  form.classList.remove("was-validated");
});

render();
updateCart();
