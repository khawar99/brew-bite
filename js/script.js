
// ========================================
// BREW & BITE CAFE - MAIN JAVASCRIPT
// ========================================


// ========================================
// 1. PRODUCT DETAILS DATA
// ========================================

const products = {

    "signature-coffee": {
        name: "Signature Coffee",
        category: "Coffee",
        price: 450,
        image: "signature-coffee.jpg",
        description: "Rich, aromatic coffee prepared fresh for your perfect break.",
        ingredients: ["Coffee beans", "Fresh milk", "Sugar"]
    },

    "fresh-croissants": {
        name: "Fresh Croissants",
        category: "Pastries",
        price: 350,
        image: "fresh-croissants.jpg",
        description: "Golden, flaky pastries baked to bring warmth to your day.",
        ingredients: ["Flour", "Butter", "Milk", "Yeast", "Sugar"]
    },

    "chocolate-cake": {
        name: "Chocolate Cake",
        category: "Cakes",
        price: 550,
        image: "chocolate-cake.jpg",
        description: "A rich chocolate treat for every sweet craving.",
        ingredients: ["Chocolate", "Flour", "Cocoa powder", "Sugar", "Eggs"]
    },

    "classic-cappuccino": {
        name: "Classic Cappuccino",
        category: "Coffee",
        price: 400,
        image: "cappuccino.jpg",
        description: "Enjoy our rich and creamy cappuccino, made with freshly brewed espresso and perfectly steamed milk.",
        ingredients: ["Espresso", "Steamed milk", "Milk foam", "Cocoa powder"]
    },

    "iced-coffee": {
        name: "Iced Coffee",
        category: "Cold Drinks",
        price: 450,
        image: "iced-coffee.jpg",
        description: "Chilled coffee served over ice for a refreshing café experience.",
        ingredients: ["Coffee", "Cold milk", "Ice cubes", "Sugar"]
    },

    "frappuccino": {
        name: "Caramel Frappuccino",
        category: "Cold Drinks",
        price: 550,
        image: "frappuccino.jpg",
        description: "A creamy, blended coffee drink with delicious caramel flavour.",
        ingredients: ["Coffee", "Milk", "Caramel syrup", "Ice", "Whipped cream"]
    },

    "cinnamon-rolls": {
        name: "Cinnamon Rolls",
        category: "Pastries",
        price: 350,
        image: "cinnamon-rolls.jpg",
        description: "Soft, freshly baked rolls filled with cinnamon and topped with icing.",
        ingredients: ["Flour", "Butter", "Cinnamon", "Brown sugar", "Milk", "Icing"]
    },

    "bakery-items": {
        name: "Classic Bakery Favourites",
        category: "Bakery",
        price: 450,
        image: "bakery-items.jpg",
        description: "Enjoy classic bakery treats, from buttery croissants to delicious pastries.",
        ingredients: ["Flour", "Butter", "Sugar", "Milk"]
    },

    "chocolate-chip-cookies": {
        name: "Chocolate Chip Cookies",
        category: "Cookies",
        price: 250,
        image: "chocolate-chip-cookies.jpg",
        description: "Crunchy on the outside and soft inside, filled with chocolate chips.",
        ingredients: ["Flour", "Butter", "Sugar", "Chocolate chips", "Eggs"]
    },

    "red-velvet-cupcake": {
        name: "Red Velvet Cupcake",
        category: "Desserts",
        price: 300,
        image: "red-velvet-cupcake.jpg",
        description: "A soft red velvet cupcake topped with creamy frosting.",
        ingredients: ["Flour", "Cocoa powder", "Sugar", "Eggs", "Cream cheese"]
    },

    "blueberry-muffins": {
        name: "Blueberry Muffins",
        category: "Muffins",
        price: 320,
        image: "blueberry-muffins.jpg",
        description: "Freshly baked muffins bursting with juicy blueberries.",
        ingredients: ["Flour", "Blueberries", "Milk", "Sugar", "Eggs"]
    },

    "chocolate-donut": {
        name: "Chocolate Donut",
        category: "Donuts",
        price: 220,
        image: "chocolate-donut.jpg",
        description: "A soft, fluffy donut coated with a delicious chocolate glaze.",
        ingredients: ["Flour", "Milk", "Sugar", "Yeast", "Chocolate"]
    },

    "classic-cheesecake": {
        name: "Classic Cheesecake",
        category: "Cakes",
        price: 500,
        image: "classic-cheesecake.jpg",
        description: "A smooth and creamy cheesecake with a buttery biscuit base.",
        ingredients: ["Cream cheese", "Sugar", "Eggs", "Biscuits", "Butter"]
    },

    "apple-pie": {
        name: "Apple Pie",
        category: "Pastries",
        price: 400,
        image: "apple-pie.jpg",
        description: "A delicious baked pie filled with sweet apples and warm spices.",
        ingredients: ["Apples", "Flour", "Butter", "Sugar", "Cinnamon"]
    },

    "classic-hot-chocolate": {
        name: "Classic Hot Chocolate",
        category: "Hot Drinks",
        price: 380,
        image: "classic-hot-chocolate.jpg",
        description: "A comforting cup of rich hot chocolate made with creamy milk.",
        ingredients: ["Milk", "Cocoa powder", "Chocolate", "Sugar"]
    }

};


// ========================================
// 2. CART STORAGE FUNCTIONS
// ========================================

const CART_KEY = "brewBiteCart";


function getCart() {

    try {

        const savedCart = JSON.parse(
            localStorage.getItem(CART_KEY)
        );

        if (!Array.isArray(savedCart)) {
            return [];
        }

        return savedCart.filter(function(item) {

            return products[item.id] &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0;

        });

    } catch (error) {

        return [];

    }

}


function saveCart(cart) {

    localStorage.setItem(
        CART_KEY,
        JSON.stringify(cart)
    );

}


// Update header cart count

function updateCartHeaderCount() {

    const headerCount = document.getElementById("cartHeaderCount");

    if (headerCount) {

        const cart = getCart();

        const totalItems = cart.reduce(function(total, item) {

            return total + item.quantity;

        }, 0);

        headerCount.textContent = totalItems;

    }

}


function addToCart(productId, quantity) {

    if (!products[productId]) {
        return;
    }

    const cart = getCart();

    const existingItem = cart.find(function(item) {

        return item.id === productId;

    });

    if (existingItem) {

        existingItem.quantity = Math.min(
            99,
            existingItem.quantity + quantity
        );

    } else {

        cart.push({
            id: productId,
            quantity: Math.min(99, quantity)
        });

    }

    saveCart(cart);

    updateCartHeaderCount();


    // Show success notification

    const toast = document.getElementById("cart-toast");

    if (toast) {

        toast.textContent =
            "✓ " + products[productId].name + " added to your cart!";

        toast.classList.add("show");

        clearTimeout(window.cartToastTimer);

        window.cartToastTimer = setTimeout(function() {

            toast.classList.remove("show");

        }, 2500);

    }

}


// ========================================
// 3. PRODUCT DETAILS PAGE
// ========================================


const detailImage = document.getElementById("detailImage");
const detailCategory = document.getElementById("detailCategory");
const detailName = document.getElementById("detailName");
const detailPrice = document.getElementById("detailPrice");
const detailDescription = document.getElementById("detailDescription");
const ingredientsList = document.getElementById("detailIngredients");


if (detailName && detailDescription && ingredientsList) {

    const urlParams = new URLSearchParams(window.location.search);

    const productId = urlParams.get("id");

    const product = products[productId];

    const quantityInput = document.getElementById("quantity");

    const buyNowButton = document.querySelector(".detail-buy-button");

    const addToCartButton = document.getElementById("addToCartBtn");


    if (product) {

        // Display product information

        if (detailImage) {

            detailImage.src = "../images/" + product.image;

            detailImage.alt = product.name;

        }

        if (detailCategory) {

            detailCategory.textContent = product.category;

        }

        detailName.textContent = product.name;

        detailPrice.textContent = "Rs. " + product.price;

        detailDescription.textContent = product.description;


        // Display ingredients

        ingredientsList.innerHTML = "";

        product.ingredients.forEach(function(ingredient) {

            const listItem = document.createElement("li");

            listItem.textContent = ingredient;

            ingredientsList.appendChild(listItem);

        });


        // Get valid quantity

        function getProductQuantity() {

            let quantity = parseInt(quantityInput.value);

            if (isNaN(quantity) || quantity < 1) {
                quantity = 1;
            }

            if (quantity > 99) {
                quantity = 99;
            }

            quantityInput.value = quantity;

            return quantity;

        }


        // Update Buy Now link

        function updateBuyNowLink() {

            if (buyNowButton && quantityInput) {

                const quantity = getProductQuantity();

                buyNowButton.href =
                    "order.html?product=" + productId +
                    "&quantity=" + quantity;

            }

        }


        if (quantityInput) {

            quantityInput.addEventListener("input", updateBuyNowLink);

            quantityInput.addEventListener("change", updateBuyNowLink);

            updateBuyNowLink();

        }


        // Add to Cart button

        if (addToCartButton) {

            addToCartButton.addEventListener("click", function() {

                const quantity = quantityInput
                    ? getProductQuantity()
                    : 1;

                addToCart(productId, quantity);

            });

        }

    } else {

        detailName.textContent = "Product Not Found";

        detailDescription.textContent =
            "Sorry, the product you are looking for is unavailable.";

        ingredientsList.innerHTML = "";

        if (detailPrice) {
            detailPrice.textContent = "";
        }

    }

}


// ========================================
// 4. MENU PAGE - SEARCH AND FILTER
// ========================================

const filterButtons = document.querySelectorAll(".filter-btn");

const searchInput = document.getElementById("productSearch");

const menuProducts = document.querySelectorAll(
    "#menuProducts .popular-product-card"
);

const productCount = document.getElementById("productCount");

const noProducts = document.getElementById("noProducts");


if (searchInput && menuProducts.length > 0) {

    let selectedCategory = "all";


    function filterProducts() {

        const searchValue = searchInput.value.toLowerCase().trim();

        let visibleCount = 0;

        menuProducts.forEach(function(card) {

            const category = (
                card.dataset.category || ""
            ).toLowerCase();

            const nameElement = card.querySelector(
                ".popular-product-name"
            );

            const descriptionElement = card.querySelector(
                ".popular-product-info p"
            );

            const name = nameElement
                ? nameElement.textContent.toLowerCase()
                : "";

            const description = descriptionElement
                ? descriptionElement.textContent.toLowerCase()
                : "";

            const matchesCategory =
                selectedCategory === "all" ||
                category === selectedCategory.toLowerCase();

            const matchesSearch =
                name.includes(searchValue) ||
                description.includes(searchValue) ||
                category.includes(searchValue);

            if (matchesCategory && matchesSearch) {

                card.style.display = "";

                visibleCount++;

            } else {

                card.style.display = "none";

            }

        });


        if (productCount) {

            productCount.textContent =
                "Showing " + visibleCount + " products";

        }

        if (noProducts) {

            noProducts.style.display =
                visibleCount === 0 ? "block" : "none";

        }

    }


    filterButtons.forEach(function(button) {

        button.addEventListener("click", function() {

            filterButtons.forEach(function(btn) {

                btn.classList.remove("active");

            });

            this.classList.add("active");

            selectedCategory = this.dataset.category || "all";

            filterProducts();

        });

    });


    searchInput.addEventListener("input", filterProducts);

    filterProducts();

}


// ========================================
// 5. SHOPPING CART PAGE
// ========================================

const cartItemsContainer = document.getElementById("cart-items");

const emptyCartMessage = document.getElementById("empty-cart");

const cartCount = document.getElementById("cart-count");

const summaryCount = document.getElementById("summary-count");

const cartSubtotal = document.getElementById("cart-subtotal");

const cartTotal = document.getElementById("cart-total");

const checkoutButton = document.getElementById("checkout-button");


if (cartItemsContainer) {

    function renderCart() {

        const cart = getCart();

        cartItemsContainer.innerHTML = "";

        let totalQuantity = 0;

        let totalAmount = 0;


        if (cart.length === 0) {

            if (emptyCartMessage) {
                emptyCartMessage.hidden = false;
            }

            cartItemsContainer.hidden = true;

        } else {

            if (emptyCartMessage) {
                emptyCartMessage.hidden = true;
            }

            cartItemsContainer.hidden = false;

        }


        cart.forEach(function(item) {

            const product = products[item.id];

            const itemTotal = product.price * item.quantity;

            totalQuantity += item.quantity;

            totalAmount += itemTotal;


            // Cart item container

            const cartItem = document.createElement("article");

            cartItem.className = "cart-item";


            // Product image

            const image = document.createElement("img");

            image.src = "../images/" + product.image;

            image.alt = product.name;

            image.className = "cart-item-image";


            // Product information

            const info = document.createElement("div");

            info.className = "cart-item-info";


            const name = document.createElement("h3");

            name.textContent = product.name;


            const price = document.createElement("p");

            price.textContent = "Rs. " + product.price;


            const subtotal = document.createElement("strong");

            subtotal.textContent = "Subtotal: Rs. " + itemTotal;


            // Quantity controls

            const quantityControls = document.createElement("div");

            quantityControls.className = "cart-quantity-controls";


            const decreaseButton = document.createElement("button");

            decreaseButton.type = "button";

            decreaseButton.textContent = "-";

            decreaseButton.dataset.action = "decrease";

            decreaseButton.dataset.id = item.id;

            decreaseButton.setAttribute("aria-label", "Decrease quantity");


            const quantity = document.createElement("span");

            quantity.textContent = item.quantity;


            const increaseButton = document.createElement("button");

            increaseButton.type = "button";

            increaseButton.textContent = "+";

            increaseButton.dataset.action = "increase";

            increaseButton.dataset.id = item.id;

            increaseButton.setAttribute("aria-label", "Increase quantity");


            quantityControls.appendChild(decreaseButton);

            quantityControls.appendChild(quantity);

            quantityControls.appendChild(increaseButton);


            // Remove button

            const removeButton = document.createElement("button");

            removeButton.type = "button";

            removeButton.textContent = "Remove";

            removeButton.className = "cart-remove-button";

            removeButton.dataset.action = "remove";

            removeButton.dataset.id = item.id;


            // Assemble cart item

            info.appendChild(name);

            info.appendChild(price);

            info.appendChild(quantityControls);

            info.appendChild(subtotal);

            info.appendChild(removeButton);


            cartItem.appendChild(image);

            cartItem.appendChild(info);


            cartItemsContainer.appendChild(cartItem);

        });


        // Update cart totals

        if (cartCount) {

            cartCount.textContent =
                totalQuantity + (totalQuantity === 1 ? " Item" : " Items");

        }

        if (summaryCount) {

            summaryCount.textContent = totalQuantity;

        }

        if (cartSubtotal) {

            cartSubtotal.textContent = "Rs. " + totalAmount;

        }

        if (cartTotal) {

            cartTotal.textContent = "Rs. " + totalAmount;

        }


        // Update header cart count

        updateCartHeaderCount();


        // Disable checkout when cart is empty

        if (checkoutButton) {

            if (cart.length === 0) {

                checkoutButton.style.pointerEvents = "none";

                checkoutButton.style.opacity = "0.5";

                checkoutButton.setAttribute("aria-disabled", "true");

            } else {

                checkoutButton.style.pointerEvents = "";

                checkoutButton.style.opacity = "";

                checkoutButton.removeAttribute("aria-disabled");

            }

        }

    }


    // Handle cart buttons

    cartItemsContainer.addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) {
            return;
        }

        const productId = button.dataset.id;

        const action = button.dataset.action;

        let cart = getCart();

        const item = cart.find(function(cartItem) {

            return cartItem.id === productId;

        });

        if (!item) {
            return;
        }


        if (action === "increase") {

            if (item.quantity < 99) {
                item.quantity++;
            }

        } else if (action === "decrease") {

            item.quantity--;

            if (item.quantity < 1) {

                cart = cart.filter(function(cartItem) {

                    return cartItem.id !== productId;

                });

            }

        } else if (action === "remove") {

            cart = cart.filter(function(cartItem) {

                return cartItem.id !== productId;

            });

        }


        saveCart(cart);

        updateCartHeaderCount();

        renderCart();

    });


    renderCart();

}



// ========================================
// 6. ORDER PAGE - DISPLAY ORDER ITEMS
// ========================================

const orderForm = document.getElementById("order-form");
const orderItemsContainer = document.getElementById("order-items");
const totalAmount = document.getElementById("total-amount");
const orderConfirmation = document.getElementById("order-confirmation");


if (orderForm && orderItemsContainer && totalAmount) {

    const orderParams = new URLSearchParams(window.location.search);

    const directProductId = orderParams.get("product");

    let orderItems = [];
    let orderSource = "cart";


    // Get products from Buy Now or Cart

    if (directProductId && products[directProductId]) {

        orderSource = "direct";

        let quantity = parseInt(orderParams.get("quantity")) || 1;

        quantity = Math.max(1, Math.min(quantity, 99));

        orderItems = [{
            id: directProductId,
            quantity: quantity
        }];

    } else {

        orderItems = getCart();

    }


    // Display order items

    function displayOrderItems() {

        orderItemsContainer.innerHTML = "";

        let total = 0;

        if (orderItems.length === 0) {

            orderItemsContainer.textContent =
                "Your order is empty. Please select products first.";

            totalAmount.textContent = "Rs. 0";

            return;

        }


        orderItems.forEach(function(item) {

            const product = products[item.id];

            if (!product) return;

            const itemTotal = product.price * item.quantity;

            total += itemTotal;

            const itemRow = document.createElement("div");

            itemRow.className = "order-item";

            const itemName = document.createElement("span");

            itemName.textContent =
                product.name + " × " + item.quantity;

            const itemPrice = document.createElement("strong");

            itemPrice.textContent = "Rs. " + itemTotal;

            itemRow.appendChild(itemName);

            itemRow.appendChild(itemPrice);

            orderItemsContainer.appendChild(itemRow);

        });


        totalAmount.textContent = "Rs. " + total;

    }


    displayOrderItems();


    // Place Order

    orderForm.addEventListener("submit", function(event) {

        event.preventDefault();

        // Check if order contains products

        if (orderItems.length === 0) {

            alert("Please select at least one product before placing your order.");

            return;

        }


        // Validate form fields

        if (!orderForm.checkValidity()) {

            orderForm.reportValidity();

            return;

        }


        // Collect customer details and cart items
        const submitButton = orderForm.querySelector(
            'button[type="submit"]'
        );

        const customerName =
            document.getElementById("full-name").value.trim();

        const orderPayload = {
            customer: {
                fullName: customerName,
                phone: document.getElementById("phone").value.trim(),
                email: document.getElementById("email").value.trim(),
                address: document.getElementById("address").value.trim()
            },
            payment: orderForm.querySelector(
                'input[name="payment"]:checked'
            ).value,
            items: orderItems.map(function(item) {
                return { id: item.id, quantity: item.quantity };
            })
        };

        // Prevent duplicate submission while saving
        submitButton.disabled = true;
        submitButton.textContent = "Placing order...";

        // Save the order to the server (PostgreSQL)
        fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(orderPayload)
        })
        .then(function(response) {

            return response.json().catch(function() {
                return {};
            }).then(function(data) {

                if (!response.ok) {
                    throw new Error(
                        data.error ||
                        "Could not place your order. Please try again."
                    );
                }

                return data;

            });

        })
        .then(function(data) {

            // Show confirmation with the order number from the server
            orderConfirmation.textContent =
                "Thank you, " + customerName +
                "! Your order #" + data.orderId +
                " has been placed successfully. " +
                "Your total amount is Rs. " + data.totalAmount + ".";

            orderConfirmation.hidden = false;

            // Clear cart after a successful order
            if (orderSource === "cart") {

                localStorage.removeItem(CART_KEY);

                updateCartHeaderCount();

            }

            submitButton.textContent = "Order Placed";

        })
        .catch(function(error) {

            alert(error.message);

            submitButton.disabled = false;
            submitButton.textContent = "Place Order";

        });
    });

}


// ========================================
// 7. GENERAL NAVIGATION
// ========================================

const navLinks = document.querySelectorAll(".navbar a");

navLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        const nav = document.querySelector(".navbar");

        if (nav) {

            nav.classList.remove("active");

        }

    });

});


// ========================================
// 8. INITIALIZE HEADER CART COUNT
// ========================================

updateCartHeaderCount();
