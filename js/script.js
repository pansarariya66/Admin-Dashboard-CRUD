// Step 1 Basic Navigation, Clock & Theme Script
// 1. Live Clock
function updateClock() {
    const now = new Date();
    document.getElementById("liveClock").innerText = now.toLocaleString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
}
updateClock();
setInterval(updateClock, 1000);

// 2. Dark / Light Mode Toggle
const themeToggleBtn = document.getElementById("themeToggleBtn");
themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");
    const isDark = document.body.classList.contains("dark-theme");
    themeToggleBtn.innerHTML = isDark 
        ? '<i class="fa-mosaic fa-solid fa-sun"></i> Light Mode'
        : '<i class="fa-solid fa-moon"></i> Dark Mode'
});

// 3. Single-Page SideBar Navigation
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".content-section");
const pageTitle = document.getElementById("pageTitle");

navLinks.forEach((btn) => {
    btn.addEventListener("click", () => {
        navLinks.forEach((b) => b.classList.remove("active"));
        sections.forEach((sec) => sec.classList.remove("active"));

        btn.classList.add("active");
        const targetId = btn.dataset.target;
        document.getElementById(targetId).classList.add("active");
        pageTitle.innerText = btn.innerText.trim();
    });
});

// Step 2: Dummy JSON API Integration
const limit = 6;
let skip = 0;
let totalProducts = 0;
let currentSearch = "";
let currentSort = "";

const apiProductBody = document.getElementById("apiProductBody");
const apiStatusMsg = document.getElementById("apiStatusMsg");
const apiSearchInput = document.getElementById("apiSearchInput");
const apiSortSelect = document.getElementById("apiSortSelect");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const pageInfo = document.getElementById("pageInfo");

// Fetch products with paginaton , search & sort
async function fetchApiProducts() {
    apiStatusMsg.innerText = "Loading products form API...";

    try {
        let url = "";

        if (currentSearch) {
            url = `https://dummyjson.com/products/search?q=${encodeURIComponent(currentSearch)}&limit=${limit}&skip=${skip}`;
        } else {
            url = `https://dummyjson.com/products?limit=${limit}&skip=${skip}`;
        }
        if (currentSort) {
            url += `&sortBy=price&order=${currentSort}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

        const data = await response.json();
        totalProducts = data.total;

        renderApiProducts(data.products);
        updatePaginationUI();
        UpdateApiOverviewStats(data);
        apiStatusMsg.innerText = "";
    } catch (error) {
        apiStatusMsg.innerText = `Error: ${error.message}`;
    }
}

// Render products into table rows
function renderApiProducts(products) {
    if (!products || products.length === 0) {
        apiProductBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:20px;">No Products found.</td></tr>`;
        return;
    }

    let rowHTML = "";
    products.forEach((p) => {
        rowHTML += `
            <tr>
                <td><strong>${p.id}</strong></td>
                <td><img src="${p.thumbnail}" alt="${p.title}" class="product-thumb"></td>
                <td>${p.title}</td>
                <td>${p.category}</td>
                <td>${p.price}</td>
                <td>⭐ ${p.rating}</td>
            </tr>
        `;
    });
    apiProductBody.innerHTML = rowHTML;
}

// Update previous / Next buttons & page Number
function updatePaginationUI() {
    const currentPage = Math.floor(skip / limit) + 1;
    const totalPages = Math.max(1, Math.ceil(totalProducts / limit));

    pageInfo.innerText = `Page ${currentPage} of ${totalPages} (Total: ${totalProducts})`;
    prevPageBtn.disabled = skip === 0;
    nextPageBtn.disabled = skip + limit >= totalProducts;
}

// Update top Dashboard Analytics Cards from API data
function UpdateApiOverviewStats(data) {
    const statProductEl = document.getElementById("statApiProduct");
    const statRatingEl = document.getElementById("statAvgRating");

    if (statProductEl) statProductEl.innerText = data.total;

    if (statRatingEl && data.products.length > 0) {
        const sumRating = data.products.reduce((acc, item) => acc + item.rating, 0);
        const avgRating = (sumRating / data.products.length).toFixed(1);
        statRatingEl.innerText = `⭐ ${avgRating}`;
    }
}

// Event Listeners for Search, Sort & Pagination
apiSearchInput.addEventListener("input", () => {
    currentSearch = apiSearchInput.value.trim();
    skip = 0;
    fetchApiProducts();
});

apiSortSelect.addEventListener("change", () => {
    currentSort = apiSortSelect.value;
    skip = 0;
    fetchApiProducts();
});

prevPageBtn.addEventListener("click", () => {
    if (skip >= limit) {
        skip -= limit;
        fetchApiProducts();
    }
});

nextPageBtn.addEventListener("click", () => {
    if (skip + limit < totalProducts) {
        skip += limit;
        fetchApiProducts();
    }
});

fetchApiProducts();

// Clousers for Private Session State
function createAdminSession(initialName) {
    let adminName = initialName; // Private variable via Clouser

    return {
        getName: () => adminName,
        setName: (newName) => {
            if (newName && newName.trim()) {
                adminName = newName.trim();
            }
        }
    };
}

const adminSession = createAdminSession("Riya");
const authActionBtn = document.getElementById("authActionBtn");

if (authActionBtn) {
    authActionBtn.addEventListener("click", () => {
        const updatedName = prompt("Enter Admin Name:", adminSession.getName());
        if (updatedName) {
            const name = adminSession.setName(updatedName);
            authActionBtn.innerHTML = `<i class="fa-solid fa-user-shield"></i> Admin : ${name}`;
            const welcomeHeading = document.querySelector(".welcome-banner h2");
            if (welcomeHeading) welcomeHeading.innerText = `Welcome back, ${name} ! 👋`;
        }
    });
}

// Order Stats & DOM Elements
let orders = JSON.parse(localStorage.getItem("_admin_orders") || "[]");

const orderForm = document.getElementById("orderForm");
const editOrderId = document.getElementById("editOrderId");
const customerNameInput = document.getElementById("customerName");
const productNameInput = document.getElementById("productName");
const orderAmountInput = document.getElementById("orderAmount");
const orderStatusInput = document.getElementById("orderStatus");
const orderFormInput = document.getElementById("orderForm");
const orderFormTitle = document.getElementById("orderFormTitle")
const orderSubmitBtn = document.getElementById("orderSubmitBtn");
const cancelOrderEditBtn = document.getElementById("cancelOrderEditBtn");
const ordersTableBody = document.getElementById("ordersTableBody")
const orderSearchInput = document.getElementById("orderSearchInput");

// Save to localstorage , render table & update overview cards
function syncOrders() {
    localStorage.setItem("_admin_orders", JSON.stringify(orders));
    renderOrdersTable(orders);
    updateOrderOverviewStats();
}

// Update Dashboard Overview cards using .reduce()
function updateOrderOverviewStats() {
    const statOrdersEl = document.getElementById("statTotalOrders");
    const statRevenueEl = document.getElementById("statTotalRevenue");

    if (statOrdersEl) statOrdersEl.innerText = orders.length;

    if (statRevenueEl) {
        const totalRevenue = orders
            .filter((o) => o.status !== "Cancelled")
            .reduce((sum, o) => sum + Number(o.amount), 0);
        statRevenueEl.innerText = `₹${totalRevenue.toLocaleString("en-IN")}`;
    }
}

// Create or update order
orderForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const customerName = customerNameInput.value.trim();
    const productName = productNameInput.value.trim();
    const amount = Number(orderAmountInput.value);
    const status = orderStatusInput.value;  

    if (!customerName || !productName || amount <= 0) return;
    
    if (editOrderId.value) {
        // update existing order
        orders = orders.map((order) => 
            order.id === editOrderId.value
                ? {...order, customerName, productName, amount, status } 
                : order
        );
        resetOrderForm();
    } else {
        // Create new Order
        const newOrder = {
            id: "ORD-" + Math.floor(1000 + Math.random() * 9000),
            customerName,
            productName,
            amount,
            status
        };
        orders.push(newOrder);
        orderForm.reset();
    }
    syncOrders();
});

// Render Orders table
function renderOrdersTable(list) {
    if (!list || list.length === 0) {
        ordersTableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center; padding:20px;">No custom orders yet. Add one on the left!</td>
                </tr>
            `;
        return;
    }

    let html = "";
    list .forEach((o) => {
        html += `
            <tr>
                <td><strong>${o.id}</strong></td>
                <td>${o.customerName}</td>
                <td>${o.productName}</td>
                <td><strong>₹${Number(o.amount).toLocaleString("en-IN")}</strong></td>
                <td><span class="status-pill ${o.status}">${o.status}</span></td>
                <td>
                    <button type="button" class="btn-sm-edit" onclick="editOrder('${o.id}')">Edit</button>
                    <button type="button" class="btn-sm-del" onclick="deleteOrder('${o.id}')">Delete</button>
                </td>
            </tr>
        `;
    });
    ordersTableBody.innerHTML = html;
}

// Load Order into form into Editing
function editOrder(id) {
    const target = orders.find((o) => o.id === id);
    if (!target) return;

    editOrderId.value = target.id;
    customerNameInput.value = target.customerName;
    productNameInput.value = target.productName;
    orderAmountInput.value = target.amount;
    orderStatusInput.value = target.status;

    orderFormTitle.innerText = "Edit Order";
    orderSubmitBtn.innerText = "Update Order";
    cancelOrderEditBtn.style.display = "inline-block";
}

// Reset form to create mode
function resetOrderForm() {
    orderForm.reset();
    editOrderId.value = "";
    orderFormTitle.innerText = "Add new Order";
    orderSubmitBtn.innerText = "Save Order";
    cancelOrderEditBtn.style.display = "none";
}

cancelOrderEditBtn.addEventListener("click",resetOrderForm);

// Delete Order
function deleteOrder(id) {
    if (!confirm("Delete this order?")) return;
    orders = orders.filter((o) => o.id !== id);
    syncOrders();   
}

// Search Orders
orderSearchInput.addEventListener("input", () => {
    const q  = orderSearchInput.value.trim().toLowerCase();
    const filtered = orders.filter(
        (o) => 
            o.customerName.toLowerCase().includes(q) ||
            o.productName.toLowerCase().includes(q) ||
            o.id.toLowerCase().includes(q)
    );
    renderOrdersTable(filtered);
});

// Initilize Orders to load
syncOrders();