"use strict";

/* ==========================================================================
   1. Product Catalog Data (JavaScript Objects with Numeric INR Prices)
   ========================================================================== */
const products = [
  {
    id: "p101",
    name: "Wireless Headphones",
    category: "Electronics",
    price: 1499,
    description:
      "Enjoy a comfortable listening experience with modern wireless headphones.",
    icon: "🎧",
  },
  {
    id: "p102",
    name: "Smart Watch",
    category: "Accessories",
    price: 2199,
    description:
      "A stylish smartwatch concept for everyday productivity.",
    icon: "⌚",
  },
  {
    id: "p103",
    name: "Laptop Backpack",
    category: "Accessories",
    price: 899,
    description: "A practical backpack designed for everyday use.",
    icon: "🎒",
  },
  {
    id: "p104",
    name: "Bluetooth Speaker",
    category: "Electronics",
    price: 1299,
    description:
      "A compact speaker concept for enjoying music anywhere.",
    icon: "🔊",
  },
  {
    id: "p105",
    name: "Desk Lamp",
    category: "Home",
    price: 699,
    description: "A modern desk lamp design for your workspace.",
    icon: "💡",
  },
  {
    id: "p106",
    name: "Mechanical Keyboard",
    category: "Electronics",
    price: 1799,
    description: "A stylish keyboard concept for comfortable typing.",
    icon: "⌨️",
  },
];

/* ==========================================================================
   2. Application State
   ========================================================================== */
let cart = [];
let activeCategory = "All";
let lastFocusedElement = null;
let modalCloseTimer = null;

/* ==========================================================================
   3. DOM References
   ========================================================================== */
const appShell = document.getElementById("app-shell");
const productGrid = document.getElementById("product-grid");
const categoryFilters = document.getElementById("category-filters");
const cartItemsContainer = document.getElementById("cart-items");
const cartBadge = document.getElementById("cart-badge");
const navCartLink = document.getElementById("nav-cart-link");

const summaryUniqueCount = document.getElementById("summary-unique-count");
const summaryTotalItems = document.getElementById("summary-total-items");
const summarySubtotal = document.getElementById("summary-subtotal");
const summaryFinalTotal = document.getElementById("summary-final-total");
const checkoutEmptyAlert = document.getElementById("checkout-empty-alert");
const proceedCheckoutBtn = document.getElementById("proceed-checkout-btn");

const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const primaryNav = document.getElementById("primary-nav");

const checkoutModal = document.getElementById("checkout-modal");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalOrderView = document.getElementById("modal-order-view");
const modalItemsList = document.getElementById("modal-items-list");
const modalTotalAmount = document.getElementById("modal-total-amount");
const continueShoppingBtn = document.getElementById("continue-shopping-btn");
const confirmOrderBtn = document.getElementById("confirm-order-btn");

const modalConfirmationView = document.getElementById(
  "modal-confirmation-view"
);
const confirmationOrderSummary = document.getElementById(
  "confirmation-order-summary"
);
const confirmationDoneBtn = document.getElementById("confirmation-done-btn");

const toastContainer = document.getElementById("toast-container");

/* ==========================================================================
   4. Currency Formatting & Price Calculation Functions
   ========================================================================== */
const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/**
 * Formats a numeric price as Indian Rupees (e.g., ₹1,499).
 * @param {number} price
 * @returns {string}
 */
function formatPrice(price) {
  return inrFormatter.format(Number(price) || 0);
}

/**
 * Finds a product object in the catalog by its unique ID.
 * @param {string} productId
 * @returns {object|undefined}
 */
function findProductById(productId) {
  return products.find((product) => product.id === productId);
}

/**
 * Calculates the numeric subtotal for a single product in the cart.
 * Supports either (productId, quantity) or a cart item object.
 * @param {string|object} productIdOrItem
 * @param {number} [quantity]
 * @returns {number}
 */
function calculateItemSubtotal(productIdOrItem, quantity) {
  let targetId = productIdOrItem;
  let targetQty = quantity;

  if (typeof productIdOrItem === "object" && productIdOrItem !== null) {
    targetId = productIdOrItem.productId;
    targetQty = productIdOrItem.quantity;
  }

  const product = findProductById(targetId);
  if (!product) return 0;

  if (typeof targetQty !== "number") {
    const cartItem = cart.find((item) => item.productId === targetId);
    targetQty = cartItem ? cartItem.quantity : 0;
  }

  return product.price * targetQty;
}

/**
 * Calculates the total numeric cart value across all items.
 * @returns {number}
 */
function calculateCartTotal() {
  return cart.reduce((total, item) => {
    const product = findProductById(item.productId);
    if (!product) return total;
    return total + product.price * item.quantity;
  }, 0);
}

/**
 * Returns the sum of quantities of all products in the cart.
 * @returns {number}
 */
function calculateCartCount() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

/**
 * Returns the number of unique products currently in the cart.
 * @returns {number}
 */
function calculateUniqueItems() {
  return cart.length;
}

/* ==========================================================================
   5. Safe SVG & DOM Helper Utilities
   ========================================================================== */
/**
 * Creates an inline SVG element cleanly without innerHTML.
 * @param {number} size
 * @param {Array<{tag: string, attrs: object}>} shapes
 * @returns {SVGSVGElement}
 */
function createSvgIcon(size, shapes) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  shapes.forEach((shape) => {
    const el = document.createElementNS(svgNS, shape.tag);
    Object.entries(shape.attrs).forEach(([key, value]) => {
      el.setAttribute(key, String(value));
    });
    svg.appendChild(el);
  });

  return svg;
}

function createEmptyBagIcon() {
  return createSvgIcon(30, [
    {
      tag: "path",
      attrs: { d: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" },
    },
    { tag: "path", attrs: { d: "M3 6h18" } },
    { tag: "path", attrs: { d: "M16 10a4 4 0 0 1-8 0" } },
  ]);
}

function createTrashIcon() {
  return createSvgIcon(15, [
    { tag: "path", attrs: { d: "M3 6h18" } },
    { tag: "path", attrs: { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" } },
    { tag: "path", attrs: { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" } },
  ]);
}

function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

/* ==========================================================================
   6. Product Rendering
   ========================================================================== */
/**
 * Renders product cards dynamically from the JavaScript products array.
 * @param {string} [category="All"]
 */
function renderProducts(category = "All") {
  clearElement(productGrid);

  const visibleProducts =
    category === "All"
      ? products
      : products.filter((product) => product.category === category);

  visibleProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;

    // Visual showcase area
    const visual = document.createElement("div");
    visual.className = "product-visual";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "product-category";
    categoryBadge.textContent = product.category;

    const icon = document.createElement("span");
    icon.className = "product-icon";
    icon.setAttribute("role", "img");
    icon.setAttribute("aria-label", product.name);
    icon.textContent = product.icon;

    visual.appendChild(categoryBadge);
    visual.appendChild(icon);

    // Card body
    const body = document.createElement("div");
    body.className = "product-body";

    const title = document.createElement("h3");
    title.className = "product-title";
    title.textContent = product.name;

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description;

    // Card footer with price and Add to Cart button
    const footer = document.createElement("div");
    footer.className = "product-footer";

    const priceWrap = document.createElement("div");
    priceWrap.className = "product-price-wrap";

    const priceLabel = document.createElement("span");
    priceLabel.className = "product-price-label";
    priceLabel.textContent = "Price";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    priceWrap.appendChild(priceLabel);
    priceWrap.appendChild(price);

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "add-to-cart-btn";
    addButton.dataset.productId = product.id;
    addButton.setAttribute("aria-label", `Add ${product.name} to cart`);
    addButton.textContent = "Add to Cart";

    footer.appendChild(priceWrap);
    footer.appendChild(addButton);

    body.appendChild(title);
    body.appendChild(description);
    body.appendChild(footer);

    card.appendChild(visual);
    card.appendChild(body);
    productGrid.appendChild(card);
  });
}

/* ==========================================================================
   7. Cart Operations & State Management
   ========================================================================== */
/**
 * Adds a product to the cart by ID or increments its quantity if present.
 * @param {string} productId
 */
function addToCart(productId) {
  const product = findProductById(productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.productId === productId);

  if (existingItem) {
    existingItem.quantity += 1;
    showNotification(
      `Updated ${product.name} quantity to ${existingItem.quantity}.`,
      "success"
    );
  } else {
    cart.push({
      productId: product.id,
      quantity: 1,
    });
    showNotification(`${product.name} added to your cart.`, "success");
  }

  hideEmptyCheckoutAlert();
  renderCart();
  updateCartBadge();
}

/**
 * Increases the quantity of a cart item by 1 using its unique product ID.
 * @param {string} productId
 */
function increaseQuantity(productId) {
  const cartItem = cart.find((item) => item.productId === productId);
  if (!cartItem) return;

  cartItem.quantity += 1;
  renderCart();
  updateCartBadge();
}

/**
 * Decreases the quantity of a cart item by 1, removing it if quantity reaches 0.
 * @param {string} productId
 */
function decreaseQuantity(productId) {
  const cartItem = cart.find((item) => item.productId === productId);
  if (!cartItem) return;

  if (cartItem.quantity <= 1) {
    removeFromCart(productId);
    return;
  }

  cartItem.quantity -= 1;
  renderCart();
  updateCartBadge();
}

/**
 * Removes a product from the cart using its unique product ID.
 * @param {string} productId
 */
function removeFromCart(productId) {
  const product = findProductById(productId);
  const initialLength = cart.length;

  cart = cart.filter((item) => item.productId !== productId);

  if (cart.length !== initialLength) {
    renderCart();
    updateCartBadge();
    if (product) {
      showNotification(`${product.name} removed from cart.`, "info");
    }
  }
}

/* ==========================================================================
   8. Cart Rendering & Badge Updates
   ========================================================================== */
function hideEmptyCheckoutAlert() {
  checkoutEmptyAlert.textContent = "";
  checkoutEmptyAlert.hidden = true;
}

/**
 * Updates the shopping cart summary numbers.
 */
function updateCartSummary() {
  const uniqueItems = calculateUniqueItems();
  const totalQuantity = calculateCartCount();
  const totalAmount = calculateCartTotal();

  summaryUniqueCount.textContent = String(uniqueItems);
  summaryTotalItems.textContent = String(totalQuantity);
  summarySubtotal.textContent = formatPrice(totalAmount);
  summaryFinalTotal.textContent = formatPrice(totalAmount);
}

/**
 * Renders the dynamic cart items list or empty cart state.
 */
function renderCart() {
  clearElement(cartItemsContainer);

  if (cart.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-cart-state";

    const iconWrap = document.createElement("div");
    iconWrap.className = "empty-cart-icon";
    iconWrap.appendChild(createEmptyBagIcon());

    const emptyTitle = document.createElement("h3");
    emptyTitle.className = "empty-cart-title";
    emptyTitle.textContent = "Your cart is empty!";

    const emptySubtitle = document.createElement("p");
    emptySubtitle.className = "empty-cart-subtitle";
    emptySubtitle.textContent = "Looks like you haven't added anything yet.";

    const startShoppingBtn = document.createElement("button");
    startShoppingBtn.type = "button";
    startShoppingBtn.className = "btn btn-primary start-shopping-btn";
    startShoppingBtn.textContent = "Start Shopping";

    emptyState.appendChild(iconWrap);
    emptyState.appendChild(emptyTitle);
    emptyState.appendChild(emptySubtitle);
    emptyState.appendChild(startShoppingBtn);

    cartItemsContainer.appendChild(emptyState);
    updateCartSummary();
    return;
  }

  cart.forEach((item) => {
    const product = findProductById(item.productId);
    if (!product) return;

    const itemSubtotal = calculateItemSubtotal(product.id, item.quantity);

    const card = document.createElement("article");
    card.className = "cart-item-card";
    card.dataset.productId = product.id;

    // Product info section
    const mainInfo = document.createElement("div");
    mainInfo.className = "cart-item-main";

    const icon = document.createElement("div");
    icon.className = "cart-item-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = product.icon;

    const details = document.createElement("div");
    details.className = "cart-item-details";

    const name = document.createElement("h3");
    name.className = "cart-item-name";
    name.textContent = product.name;

    const unitPrice = document.createElement("p");
    unitPrice.className = "cart-item-price";
    unitPrice.textContent = `Price: ${formatPrice(product.price)}`;

    details.appendChild(name);
    details.appendChild(unitPrice);
    mainInfo.appendChild(icon);
    mainInfo.appendChild(details);

    // Quantity controls, subtotal, and remove button
    const controls = document.createElement("div");
    controls.className = "cart-item-controls";

    const stepper = document.createElement("div");
    stepper.className = "quantity-stepper";

    const decreaseBtn = document.createElement("button");
    decreaseBtn.type = "button";
    decreaseBtn.className = "qty-btn";
    decreaseBtn.dataset.action = "decrease";
    decreaseBtn.dataset.productId = product.id;
    decreaseBtn.setAttribute(
      "aria-label",
      `Decrease quantity of ${product.name}`
    );
    decreaseBtn.textContent = "−";

    const qtyDisplay = document.createElement("span");
    qtyDisplay.className = "qty-value";
    qtyDisplay.setAttribute("aria-label", `Quantity: ${item.quantity}`);
    qtyDisplay.textContent = String(item.quantity);

    const increaseBtn = document.createElement("button");
    increaseBtn.type = "button";
    increaseBtn.className = "qty-btn";
    increaseBtn.dataset.action = "increase";
    increaseBtn.dataset.productId = product.id;
    increaseBtn.setAttribute(
      "aria-label",
      `Increase quantity of ${product.name}`
    );
    increaseBtn.textContent = "+";

    stepper.appendChild(decreaseBtn);
    stepper.appendChild(qtyDisplay);
    stepper.appendChild(increaseBtn);

    const subtotalGroup = document.createElement("div");
    subtotalGroup.className = "cart-item-subtotal-group";

    const subtotalWrap = document.createElement("div");
    subtotalWrap.className = "cart-item-subtotal-wrap";

    const subtotalLabel = document.createElement("span");
    subtotalLabel.className = "cart-subtotal-label";
    subtotalLabel.textContent = "Subtotal";

    const subtotalValue = document.createElement("span");
    subtotalValue.className = "cart-item-subtotal";
    subtotalValue.textContent = formatPrice(itemSubtotal);

    subtotalWrap.appendChild(subtotalLabel);
    subtotalWrap.appendChild(subtotalValue);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-item-btn";
    removeBtn.dataset.action = "remove";
    removeBtn.dataset.productId = product.id;
    removeBtn.setAttribute("aria-label", `Remove ${product.name} from cart`);

    const removeText = document.createElement("span");
    removeText.textContent = "Remove";

    removeBtn.appendChild(createTrashIcon());
    removeBtn.appendChild(removeText);

    subtotalGroup.appendChild(subtotalWrap);
    subtotalGroup.appendChild(removeBtn);

    controls.appendChild(stepper);
    controls.appendChild(subtotalGroup);

    card.appendChild(mainInfo);
    card.appendChild(controls);
    cartItemsContainer.appendChild(card);
  });

  updateCartSummary();
}

/**
 * Updates the shopping cart count badge in the navigation bar.
 */
function updateCartBadge() {
  const totalCount = calculateCartCount();
  cartBadge.textContent = String(totalCount);

  const itemWord = totalCount === 1 ? "item" : "items";
  navCartLink.setAttribute(
    "aria-label",
    `View shopping cart, ${totalCount} ${itemWord}`
  );

  cartBadge.classList.remove("is-bump");
  void cartBadge.offsetWidth; // Restart badge transition cleanly
  cartBadge.classList.add("is-bump");
}

/* ==========================================================================
   9. Checkout Preview Modal
   ========================================================================== */
/**
 * Returns focusable elements inside the checkout modal for focus trapping.
 * @returns {HTMLElement[]}
 */
function getModalFocusableElements() {
  const selector =
    'button:not([disabled]):not([hidden]), [href], [tabindex]:not([tabindex="-1"])';
  return Array.from(checkoutModal.querySelectorAll(selector)).filter(
    (el) => !el.closest("[hidden]")
  );
}

/**
 * Opens the checkout preview modal or warns gracefully if the cart is empty.
 */
function openCheckoutModal() {
  if (cart.length === 0) {
    const emptyMessage =
      "Your cart is empty. Add some products before checkout.";
    checkoutEmptyAlert.textContent = emptyMessage;
    checkoutEmptyAlert.hidden = false;
    showNotification(emptyMessage, "warning");
    return;
  }

  hideEmptyCheckoutAlert();

  if (modalCloseTimer) {
    clearTimeout(modalCloseTimer);
    modalCloseTimer = null;
  }

  // Populate modal order summary items safely
  clearElement(modalItemsList);

  cart.forEach((item) => {
    const product = findProductById(item.productId);
    if (!product) return;

    const subtotal = calculateItemSubtotal(product.id, item.quantity);

    const listItem = document.createElement("li");
    listItem.className = "modal-item";

    const leftCol = document.createElement("div");

    const itemName = document.createElement("p");
    itemName.className = "modal-item-name";
    itemName.textContent = `${product.icon} ${product.name}`;

    const itemMeta = document.createElement("p");
    itemMeta.className = "modal-item-meta";
    itemMeta.textContent = `Price: ${formatPrice(product.price)} × Quantity: ${
      item.quantity
    }`;

    leftCol.appendChild(itemName);
    leftCol.appendChild(itemMeta);

    const itemSubtotal = document.createElement("span");
    itemSubtotal.className = "modal-item-subtotal";
    itemSubtotal.textContent = formatPrice(subtotal);

    listItem.appendChild(leftCol);
    listItem.appendChild(itemSubtotal);
    modalItemsList.appendChild(listItem);
  });

  modalTotalAmount.textContent = formatPrice(calculateCartTotal());

  // Show order summary view initially
  modalOrderView.hidden = false;
  modalConfirmationView.hidden = true;

  // Save trigger focus & prevent background interaction
  lastFocusedElement = document.activeElement;
  appShell.setAttribute("aria-hidden", "true");
  if ("inert" in appShell) {
    appShell.inert = true;
  }
  document.body.classList.add("modal-open");

  checkoutModal.hidden = false;
  requestAnimationFrame(() => {
    checkoutModal.classList.add("is-open");
    closeModalBtn.focus();
  });
}

/**
 * Closes the checkout preview modal and restores background interaction.
 */
function closeCheckoutModal(restoreFocus = true) {
  if (checkoutModal.hidden) return;

  checkoutModal.classList.remove("is-open");
  document.body.classList.remove("modal-open");
  appShell.removeAttribute("aria-hidden");
  if ("inert" in appShell) {
    appShell.inert = false;
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const finishClose = () => {
    checkoutModal.hidden = true;
    modalCloseTimer = null;
    if (
      restoreFocus &&
      lastFocusedElement &&
      typeof lastFocusedElement.focus === "function"
    ) {
      lastFocusedElement.focus();
    }
  };

  if (prefersReducedMotion) {
    finishClose();
  } else {
    modalCloseTimer = setTimeout(finishClose, 240);
  }
}

/**
 * Displays the demo order confirmation message without processing real payments.
 */
function confirmDemoOrder() {
  if (cart.length === 0) return;

  const totalItems = calculateCartCount();
  const uniqueItems = calculateUniqueItems();
  const totalAmount = formatPrice(calculateCartTotal());

  confirmationOrderSummary.textContent = `Demo Order Summary: ${totalItems} item(s) across ${uniqueItems} product(s) • Total Amount: ${totalAmount}`;

  modalOrderView.hidden = true;
  modalConfirmationView.hidden = false;

  // Reset cart after demo order confirmation
  cart = [];
  renderCart();
  updateCartBadge();

  showNotification("Your demo order has been placed successfully!", "success");
  confirmationDoneBtn.focus();
}

/* ==========================================================================
   10. Toast Notification System
   ========================================================================== */
/**
 * Displays a small non-blocking notification banner.
 * @param {string} message
 * @param {"success"|"warning"|"info"} [type="success"]
 */
function showNotification(message, type = "success") {
  // Keep at most 3 active notifications stacked
  while (toastContainer.children.length >= 3) {
    toastContainer.removeChild(toastContainer.firstChild);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", "status");

  const dot = document.createElement("span");
  dot.className = "toast-dot";
  dot.setAttribute("aria-hidden", "true");

  const text = document.createElement("span");
  text.textContent = message;

  toast.appendChild(dot);
  toast.appendChild(text);
  toastContainer.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("is-visible");
  });

  setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => {
      if (toast.parentNode === toastContainer) {
        toastContainer.removeChild(toast);
      }
    }, 240);
  }, 3000);
}

/* ==========================================================================
   11. Navigation & Event Listeners
   ========================================================================== */
function setMobileMenuOpen(isOpen) {
  primaryNav.classList.toggle("is-open", isOpen);
  mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  mobileMenuBtn.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu"
  );
}

// Toggle mobile menu
mobileMenuBtn.addEventListener("click", () => {
  const isCurrentlyOpen = mobileMenuBtn.getAttribute("aria-expanded") === "true";
  setMobileMenuOpen(!isCurrentlyOpen);
});

// Close mobile menu when a nav link is clicked
primaryNav.addEventListener("click", (event) => {
  if (event.target.closest(".nav-link")) {
    setMobileMenuOpen(false);
  }
});

// Category filter buttons (event delegation)
categoryFilters.addEventListener("click", (event) => {
  const filterBtn = event.target.closest(".filter-btn");
  if (!filterBtn) return;

  const selectedCategory = filterBtn.dataset.category;
  if (!selectedCategory || selectedCategory === activeCategory) return;

  activeCategory = selectedCategory;

  Array.from(categoryFilters.querySelectorAll(".filter-btn")).forEach((btn) => {
    const isActive = btn.dataset.category === activeCategory;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  renderProducts(activeCategory);
});

// Add to Cart delegation inside product grid
productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-to-cart-btn");
  if (!addButton) return;

  const { productId } = addButton.dataset;
  if (productId) {
    addToCart(productId);
  }
});

// Cart item actions delegation (+, -, Remove, Start Shopping)
cartItemsContainer.addEventListener("click", (event) => {
  const startShoppingBtn = event.target.closest(".start-shopping-btn");
  if (startShoppingBtn) {
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;

  const { action, productId } = actionButton.dataset;
  if (!productId) return;

  if (action === "increase") {
    increaseQuantity(productId);
  } else if (action === "decrease") {
    decreaseQuantity(productId);
  } else if (action === "remove") {
    removeFromCart(productId);
  }
});

// Checkout modal controls
proceedCheckoutBtn.addEventListener("click", openCheckoutModal);
closeModalBtn.addEventListener("click", closeCheckoutModal);
continueShoppingBtn.addEventListener("click", closeCheckoutModal);
confirmOrderBtn.addEventListener("click", confirmDemoOrder);

confirmationDoneBtn.addEventListener("click", () => {
  closeCheckoutModal(false);
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});

// Close modal when clicking backdrop outside modal-dialog
checkoutModal.addEventListener("click", (event) => {
  if (event.target === checkoutModal) {
    closeCheckoutModal();
  }
});

// Keyboard support: Escape closes modal or mobile menu; Tab traps focus in modal
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!checkoutModal.hidden) {
      closeCheckoutModal();
      return;
    }
    if (primaryNav.classList.contains("is-open")) {
      setMobileMenuOpen(false);
      mobileMenuBtn.focus();
    }
  }

  if (event.key === "Tab" && !checkoutModal.hidden) {
    const focusable = getModalFocusableElements();
    if (focusable.length === 0) return;

    const firstElement = focusable[0];
    const lastElement = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }
});

// Close mobile menu if clicked outside header on small viewports
document.addEventListener("click", (event) => {
  if (
    primaryNav.classList.contains("is-open") &&
    !event.target.closest(".site-header")
  ) {
    setMobileMenuOpen(false);
  }
});

/* ==========================================================================
   12. Initial Render on Page Load
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderCart();
  updateCartBadge();
});
