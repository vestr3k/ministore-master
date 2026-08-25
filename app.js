import { db } from "./firebase.js";

import {
  collection,
  getDocs,
  addDoc,
  doc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


let products = [];
let cart = [];

let selectedCategory = "All";

let whatsappNumber = "";


/* LOAD STORE */

async function loadStore() {

  const settingsRef = doc(db, "settings", "store");

  const snapshot = await getDoc(settingsRef);

  if (!snapshot.exists()) return;

  const data = snapshot.data();

  document.getElementById("storeName").textContent =
    data.name || "MiniStore";

  document.getElementById("heroTitle").textContent =
    data.hero || "Welcome to our store ???";

  whatsappNumber =
    data.whatsapp || "";

  if (data.logo) {

    const logo =
      document.getElementById("storeLogo");

    logo.src = data.logo;

  }

}


/* LOAD PRODUCTS */

async function loadProducts() {

  const snapshot =
    await getDocs(collection(db, "products"));

  products = [];

  snapshot.forEach(doc => {

    products.push({
      id: doc.id,
      ...doc.data()
    });

  });

  displayCategories();

  displayProducts();

}


/* CATEGORIES */

function displayCategories() {

  const container =
    document.getElementById("categories");

  const categories = [
    "All",
    ...new Set(
      products
        .map(product => product.category)
        .filter(Boolean)
    )
  ];

  container.innerHTML = "";

  categories.forEach(category => {

    const button =
      document.createElement("button");

    button.className =
      "category" +
      (category === selectedCategory
        ? " active"
        : "");

    button.textContent = category;

    button.onclick = () => {

      selectedCategory = category;

      displayCategories();
      displayProducts();

    };

    container.appendChild(button);

  });

}


/* DISPLAY PRODUCTS */

function displayProducts() {

  const container =
    document.getElementById("products");

  const search =
    document
      .getElementById("search")
      .value
      .toLowerCase();

  const filtered =
    products.filter(product => {

      const matchesSearch =
        product.name
          ?.toLowerCase()
          .includes(search);

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      return matchesSearch && matchesCategory;

    });


  container.innerHTML = "";

  if (!filtered.length) {

    container.innerHTML =
      "<p>No products found ??</p>";

    return;

  }


  filtered.forEach(product => {

    const card =
      document.createElement("div");

    card.className = "product";

    card.innerHTML = `

      <img
        src="${product.image || "https://via.placeholder.com/400"}"
        alt="${product.name}"
      >

      <div class="product-info">

        <h3>${product.name}</h3>

        <div class="price">
          Rp ${Number(product.price || 0).toLocaleString("id-ID")}
        </div>

        <p>
          ${product.description || ""}
        </p>

        <br>

        <button>
          ?? Add to cart
        </button>

      </div>

    `;

    card
      .querySelector("button")
      .onclick = () => addToCart(product);

    container.appendChild(card);

  });

}


/* SEARCH */

document
  .getElementById("search")
  .addEventListener(
    "input",
    displayProducts
  );


/* CART */

function addToCart(product) {

  const existing =
    cart.find(item => item.id === product.id);

  if (existing) {

    existing.quantity++;

  } else {

    cart.push({
      ...product,
      quantity: 1
    });

  }

  updateCart();

}


function updateCart() {

  const container =
    document.getElementById("cartItems");

  const count =
    cart.reduce(
      (sum, item) =>
        sum + item.quantity,
      0
    );

  document.getElementById("cartCount")
    .textContent = count;


  container.innerHTML = "";


  if (!cart.length) {

    container.innerHTML =
      "<p>Your cart is empty ??</p>";

  }


  cart.forEach(item => {

    const element =
      document.createElement("div");

    element.className = "cart-item";

    element.innerHTML = `

      <img src="${item.image || "https://via.placeholder.com/100"}">

      <div class="cart-item-info">

        <strong>${item.name}</strong>

        <p>
          Rp ${Number(item.price).toLocaleString("id-ID")}
        </p>

        <div class="quantity">

          <button>-</button>

          <span>${item.quantity}</span>

          <button>+</button>

        </div>

      </div>

    `;

    const buttons =
      element.querySelectorAll("button");

    buttons[0].onclick = () => {

      item.quantity--;

      if (item.quantity <= 0) {

        cart =
          cart.filter(
            x => x.id !== item.id
          );

      }

      updateCart();

    };


    buttons[1].onclick = () => {

      item.quantity++;

      updateCart();

    };


    container.appendChild(element);

  });


  const total =
    cart.reduce(
      (sum, item) =>
        sum +
        Number(item.price) *
        item.quantity,
      0
    );


  document.getElementById("cartTotal")
    .textContent =
      `Rp ${total.toLocaleString("id-ID")}`;

}


window.toggleCart = function () {

  document
    .getElementById("cartOverlay")
    .classList.toggle("show");

};


/* WHATSAPP */

window.checkoutWhatsApp = async function () {

  if (!cart.length) {

    alert("Your cart is empty!");

    return;

  }


  if (!whatsappNumber) {

    alert("WhatsApp number has not been configured.");

    return;

  }


  const total =
    cart.reduce(
      (sum, item) =>
        sum +
        Number(item.price) *
        item.quantity,
      0
    );


  let message =
    "??? *New MiniStore Order*%0A%0A";


  cart.forEach(item => {

    message +=
      `• ${item.name} x${item.quantity} - Rp ${(
        Number(item.price) *
        item.quantity
      ).toLocaleString("id-ID")}%0A`;

  });


  message +=
    `%0A?? *Total: Rp ${total.toLocaleString("id-ID")}*`;


  /* SAVE ORDER */

  await addDoc(
    collection(db, "orders"),
    {
      items: cart,
      total,
      createdAt: serverTimestamp(),
      status: "new"
    }
  );


  const cleanNumber =
    whatsappNumber
      .replace(/\D/g, "");


  window.open(
    `https://wa.me/${cleanNumber}?text=${message}`,
    "_blank"
  );

};


loadStore();
loadProducts();
updateCart();