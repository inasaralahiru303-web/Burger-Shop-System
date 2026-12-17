// Food data
let foods = [
    {id:1, name:"Classic Burger", price:850, category:"Burger",
     image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500"},
    {id:2, name:"Cheese Burger", price:1100, category:"Burger",
     image:"https://images.unsplash.com/photo-1553979459-d2229ba7433a?w=500"},
    {id:3, name:"Double Burger", price:1450, category:"Burger",
     image:"https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=500"},
    {id:4, name:"Chicken Burger", price:1200, category:"Burger",
     image:"https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=500"},
    {id:5, name:"French Fries", price:450, category:"Fries",
     image:"https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500"},
    {id:6, name:"Cheese Pizza", price:1800, category:"Pizza",
     image:"https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500"},
    {id:7, name:"Cold Drink", price:250, category:"Drinks",
     image:"https://images.unsplash.com/photo-1544145945-f90425340c7e?w=500"}
];

// Saved data
let cart = [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];
let customers = JSON.parse(localStorage.getItem("customers")) || [];



async function loadAPI() {

    const status = document.getElementById("apiStatus");

    status.innerText = "Loading food data from API...";

    try {

        const response = await fetch(
            "https://www.themealdb.com/api/json/v1/1/search.php?s=burger"
        );

        if (!response.ok) throw new Error("API request failed");

        const data = await response.json();

        if (data.meals) {

            data.meals.slice(0, 5).forEach(meal => {

                const exists = foods.some(
                    food => food.name === meal.strMeal
                );

                if (!exists) {

                    foods.push({
                        id: Date.now() + Math.floor(Math.random() * 10000),
                        name: meal.strMeal,
                        price: 950,
                        category: "Burger",
                        image: meal.strMealThumb
                    });

                }

            });

        }

        status.innerText = "✓ Food data loaded successfully from TheMealDB API";

        displayFoods();
        updateDashboard();

    } catch (error) {

        status.innerText = "API unavailable. Showing saved menu items.";

        console.error(error);

    }

}



function displayFoods(list = foods) {

    const foodList = document.getElementById("foodList");

    foodList.innerHTML = "";

    list.forEach(food => {

        foodList.innerHTML += `

            <div class="col-md-6 col-lg-4">

                <div class="food-card">

                    <img src="${food.image}" alt="${food.name}"
                    onerror="this.src='https://placehold.co/500x300?text=Food'">

                    <div class="food-info">

                        <h5>${food.name}</h5>

                        <p class="text-secondary">${food.category}</p>

                        <h6>Rs. ${food.price.toLocaleString()}</h6>

                        <button class="btn btn-warning w-100"
                        onclick="addToCart(${food.id})">

                            Add To Cart +

                        </button>

                    </div>

                </div>

            </div>

        `;

    });

    document.getElementById("totalItems").innerText = foods.length;

}



function filterFood(category) {

    if (category === "All") {

        displayFoods();

    } else {

        const filtered = foods.filter(
            food => food.category === category
        );

        displayFoods(filtered);

    }

}


function searchFood() {

    const value = document.getElementById("searchInput")
    .value.toLowerCase();

    const result = foods.filter(food =>
        food.name.toLowerCase().includes(value)
    );

    displayFoods(result);

}



function addToCart(id) {

    const food = foods.find(item => item.id === id);

    if (!food) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {

        existing.qty++;

    } else {

        cart.push({
            ...food,
            qty: 1
        });

    }

    updateCart();

}



function updateCart() {

    const cartList = document.getElementById("cartList");

    cartList.innerHTML = "";

    cart.forEach(item => {

        cartList.innerHTML += `

            <tr>

                <td>${item.name}</td>

                <td>Rs. ${item.price}</td>

                <td>
                    <button class="btn btn-sm btn-secondary"
                    onclick="changeQty(${item.id}, -1)">-</button>

                    ${item.qty}

                    <button class="btn btn-sm btn-secondary"
                    onclick="changeQty(${item.id}, 1)">+</button>
                </td>

                <td>Rs. ${(item.price * item.qty).toLocaleString()}</td>

                <td>
                    <button class="btn btn-danger btn-sm"
                    onclick="removeCart(${item.id})">Remove</button>
                </td>

            </tr>

        `;

    });

    let subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.qty, 0
    );

    let discount = Number(
        document.getElementById("discount").value
    ) || 0;

    discount = Math.min(100, Math.max(0, discount));

    document.getElementById("discount").value = discount;

    let discountAmount = subtotal * discount / 100;

    let total = subtotal - discountAmount;

    document.getElementById("subtotal").innerText =
        subtotal.toLocaleString();

    document.getElementById("discountAmount").innerText =
        discountAmount.toLocaleString();

    document.getElementById("grandTotal").innerText =
        total.toLocaleString();

}


function changeQty(id, amount) {

    const item = cart.find(food => food.id === id);

    if (!item) return;

    item.qty += amount;

    if (item.qty <= 0) {

        cart = cart.filter(food => food.id !== id);

    }

    updateCart();

}



function removeCart(id) {

    cart = cart.filter(item => item.id !== id);

    updateCart();

}



function checkout() {

    if (cart.length === 0) {

        alert("Your cart is empty!");

        return;

    }

    const customer = document.getElementById("customerName")
    .value.trim();

    if (!customer) {

        alert("Please enter customer name!");

        return;

    }

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.qty, 0
    );

    const discount = Number(
        document.getElementById("discount").value
    ) || 0;

    const total = subtotal - (subtotal * discount / 100);

    const order = {

        id: Date.now(),

        customer: customer,

        date: new Date().toLocaleString(),

        items: cart.map(item => ({...item})),

        subtotal: subtotal,

        discount: discount,

        total: total,

        status: "Pending"

    };

    orders.push(order);

    saveData();

    cart = [];

    document.getElementById("customerName").value = "";

    document.getElementById("discount").value = 0;

    updateCart();

    displayOrders();

    updateDashboard();

    showReceipt(order.id);

    alert("Order placed successfully!");

}


function saveData() {

    localStorage.setItem("orders", JSON.stringify(orders));

    localStorage.setItem("customers", JSON.stringify(customers));

}



function displayOrders() {

    const list = document.getElementById("orderList");

    list.innerHTML = "";

    orders.forEach(order => {

        list.innerHTML += `

            <tr>

                <td>#${order.id.toString().slice(-6)}</td>

                <td>${order.customer}</td>

                <td>${order.date}</td>

                <td>Rs. ${order.total.toLocaleString()}</td>

                <td>${order.status}</td>

                <td>

                    <button class="btn btn-warning btn-sm"
                    onclick="showReceipt(${order.id})">
                        Receipt
                    </button>

                    ${order.status === "Pending" ? `
                    <button class="btn btn-success btn-sm"
                    onclick="completeOrder(${order.id})">
                        Complete
                    </button>` : ""}

                </td>

            </tr>

        `;

    });

}



function completeOrder(id) {

    const order = orders.find(item => item.id === id);

    if (!order) return;

    order.status = "Completed";

    saveData();

    displayOrders();

    updateDashboard();

}



function showReceipt(id) {

    const order = orders.find(item => item.id === id);

    if (!order) return;

    let itemsHTML = order.items.map(item => `

        <p>
            ${item.name} x ${item.qty}
            <span style="float:right">
                Rs. ${(item.price * item.qty).toLocaleString()}
            </span>
        </p>

    `).join("");

    document.getElementById("receiptContent").innerHTML = `

        <div class="text-center">

            <h3>🍔 BurgerHub</h3>

            <p>Thank You For Your Order!</p>

        </div>

        <hr>

        <p>Order ID: ${order.id}</p>

        <p>Customer: ${order.customer}</p>

        <p>Date: ${order.date}</p>

        <hr>

        ${itemsHTML}

        <hr>

        <p>Subtotal: Rs. ${order.subtotal.toLocaleString()}</p>

        <p>Discount: ${order.discount}%</p>

        <h4>Total: Rs. ${order.total.toLocaleString()}</h4>

        <hr>

        <p class="text-center">Come Again ❤️</p>

    `;

    new bootstrap.Modal(
        document.getElementById("receiptModal")
    ).show();

}



function addCustomer() {

    const name = document.getElementById("newCustomer")
    .value.trim();

    const phone = document.getElementById("customerPhone")
    .value.trim();

    if (!name || !phone) {

        alert("Enter customer details!");

        return;

    }

    customers.push({

        id: Date.now(),

        name: name,

        phone: phone

    });

    saveData();

    document.getElementById("newCustomer").value = "";

    document.getElementById("customerPhone").value = "";

    displayCustomers();

}

function displayCustomers() {

    const list = document.getElementById("customerList");

    list.innerHTML = "";

    customers.forEach(customer => {

        list.innerHTML += `

            <div class="customer-item">

                <div>
                    <strong>${customer.name}</strong>
                    <br>
                    <small>${customer.phone}</small>
                </div>

                <button class="btn btn-danger btn-sm"
                onclick="deleteCustomer(${customer.id})">
                    Delete
                </button>

            </div>

        `;

    });

}

function deleteCustomer(id) {

    customers = customers.filter(
        customer => customer.id !== id
    );

    saveData();

    displayCustomers();

}



function updateDashboard() {

    const completed = orders.filter(
        order => order.status === "Completed"
    );

    const totalSales = completed.reduce(
        (sum, order) => sum + order.total, 0
    );

    document.getElementById("sales").innerText =
        "Rs. " + totalSales.toLocaleString();

    document.getElementById("totalOrders").innerText =
        orders.length;

    document.getElementById("reportSales").innerText =
        "Rs. " + totalSales.toLocaleString();

    document.getElementById("reportCount").innerText =
        completed.length;

}



document.getElementById("today").innerText =
    new Date().toLocaleDateString();

displayFoods();

updateCart();

displayOrders();

displayCustomers();

updateDashboard();

loadAPI();
