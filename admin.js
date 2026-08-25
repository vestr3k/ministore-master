import { auth, db, storage } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import {
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-storage.js";


/* AUTH */

window.login = async function () {

  const email =
    document.getElementById("email").value;

  const password =
    document.getElementById("password").value;

  try {

    await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

  } catch (error) {

    document.getElementById("loginError")
      .textContent =
        "? Login failed: " +
        error.message;

  }

};


window.logout = function () {

  signOut(auth);

};


onAuthStateChanged(auth, user => {

  if (user) {

    document.getElementById("loginPage")
      .style.display = "none";

    document.getElementById("dashboard")
      .style.display = "block";

    loadAdminProducts();
    loadOrders();
    loadSettings();

  } else {

    document.getElementById("loginPage")
      .style.display = "block";

    document.getElementById("dashboard")
      .style.display = "none";

  }

});


/* IMAGE UPLOAD */

async function uploadImage(file) {

  if (!file) return "";

  const imageRef =
    ref(
      storage,
      `products/${Date.now()}-${file.name}`
    );

  await uploadBytes(imageRef, file);

  return await getDownloadURL(imageRef);

}


/* ADD PRODUCT */

window.addProduct = async function () {

  const name =
    document.getElementById("productName").value;

  const price =
    Number(
      document.getElementById("productPrice").value
    );

  const category =
    document.getElementById("productCategory").value;

  const description =
    document.getElementById("productDescription").value;

  const file =
    document.getElementById("productImage").files[0];


  if (!name || !price) {

    alert("Enter a product name and price.");

    return;

  }


  try {

    const image =
      await uploadImage(file);


    await addDoc(
      collection(db, "products"),
      {
        name,
        price,
        category,
        description,
        image,
        createdAt: serverTimestamp()
      }
    );


    alert("? Product added!");

    document.getElementById("productName").value = "";
    document.getElementById("productPrice").value = "";
    document.getElementById("productCategory").value = "";
    document.getElementById("productDescription").value = "";
    document.getElementById("productImage").value = "";

    loadAdminProducts();

  } catch (error) {

    alert(
      "Error adding product:\n" +
      error.message
    );

  }

};


/* PRODUCTS */

async function loadAdminProducts() {

  const container =
    document.getElementById("adminProducts");

  container.innerHTML =
    "Loading...";


  const snapshot =
    await getDocs(
      collection(db, "products")
    );


  container.innerHTML = "";


  snapshot.forEach(productDoc => {

    const product =
      productDoc.data();

    const element =
      document.createElement("div");

    element.className =
      "admin-product";

    element.innerHTML = `

      <img
        src="${product.image || "https://via.placeholder.com/100"}"
      >

      <div class="admin-product-info">

        <strong>${product.name}</strong>

        <p>
          Rp ${Number(product.price).toLocaleString("id-ID")}
        </p>

        <small>
          ${product.category || "No category"}
        </small>

      </div>

      <button class="delete-button">
        ???
      </button>

    `;


    element
      .querySelector(".delete-button")
      .onclick = async () => {

        if (
          !confirm(
            `Delete "${product.name}"?`
          )
        ) return;


        await deleteDoc(
          doc(
            db,
            "products",
            productDoc.id
          )
        );


        loadAdminProducts();

      };


    container.appendChild(element);

  });

}


/* STORE SETTINGS */

async function loadSettings() {

  const snapshot =
    await getDoc(
      doc(db, "settings", "store")
    );


  if (!snapshot.exists()) return;


  const data =
    snapshot.data();


  document.getElementById("settingName")
    .value =
      data.name || "";


  document.getElementById("settingHero")
    .value =
      data.hero || "";


  document.getElementById("settingWhatsapp")
    .value =
      data.whatsapp || "";

}


window.saveSettings = async function () {

  const name =
    document.getElementById("settingName").value;

  const hero =
    document.getElementById("settingHero").value;

  const whatsapp =
    document.getElementById("settingWhatsapp").value;

  const logoFile =
    document.getElementById("settingLogo").files[0];


  let logo = "";


  if (logoFile) {

    const logoRef =
      ref(
        storage,
        `store/logo-${Date.now()}`
      );

    await uploadBytes(
      logoRef,
      logoFile
    );

    logo =
      await getDownloadURL(logoRef);

  }


  const oldSettings =
    await getDoc(
      doc(db, "settings", "store")
    );


  if (!logo && oldSettings.exists()) {

    logo =
      oldSettings.data().logo || "";

  }


  await setDoc(
    doc(db, "settings", "store"),
    {
      name,
      hero,
      whatsapp,
      logo
    }
  );


  alert("? Store settings saved!");

};


/* ORDERS */

async function loadOrders() {

  const container =
    document.getElementById("orders");

  container.innerHTML =
    "Loading orders...";


  const snapshot =
    await getDocs(
      collection(db, "orders")
    );


  container.innerHTML = "";


  if (snapshot.empty) {

    container.innerHTML =
      "<p>No orders yet.</p>";

    return;

  }


  snapshot.forEach(orderDoc => {

    const order =
      orderDoc.data();

    const element =
      document.createElement("div");

    element.className =
      "order";


    let items = "";


    (order.items || []).forEach(item => {

      items +=
        `<p>• ${item.name} × ${item.quantity}</p>`;

    });


    element.innerHTML = `

      <strong>
        Order
      </strong>

      ${items}

      <br>

      <strong>
        Total:
        Rp ${Number(order.total || 0)
          .toLocaleString("id-ID")}
      </strong>

      <p>
        Status: ${order.status || "new"}
      </p>

    `;


    container.appendChild(element);

  });

}