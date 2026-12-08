# ShopEase – Smart Shopping Cart

> **Discover. Add. Shop Smarter.**

An educational, JavaScript object-based dynamic e-commerce shopping cart web application built as part of a **Fullstack Web Development Internship** at **InternCircle**.

- **Student:** Hariom Dubey
- **Course:** Bachelor of Computer Applications (BCA), 2nd Year
- **College:** Shivalik College of Engineering
- **Internship Organization:** InternCircle

---

## 1. Project Overview

**ShopEase** is a responsive frontend shopping cart application built purely with semantic **HTML5**, modern **CSS3**, and **Vanilla JavaScript**—without any frontend frameworks, CSS libraries, backend databases, or payment gateways.

Users can browse six curated demonstration products, filter by category, add items to their cart, adjust product quantities (`+` / `-`), remove individual products, view live subtotal and final total calculations in Indian Rupees (`₹`), and preview a safe, educational order summary modal before confirming a demo order.

> **Educational Notice:** All products, prices, and checkout interactions are fictional demonstrations. No real payments, bank/card details, or sensitive personal data are collected or processed.

---

## 2. Technologies Used

- **HTML5** — Semantic structure (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`), accessible ARIA attributes, and modal landmarks.
- **CSS3** — CSS Custom Properties, Flexbox, CSS Grid, Transitions, and Mobile-First Media Queries (`320px` to `1440px+`).
- **Vanilla JavaScript (ES6+)** — Array of product objects, cart state management, `Intl.NumberFormat('en-IN')` currency formatting, safe DOM manipulation (`createElement`, `textContent`, `dataset`, `appendChild`), and event delegation.

---

## 3. Main Features

- **Responsive Sticky Navigation Bar** with brand identity, section links, dynamic cart item badge, and accessible mobile menu drawer.
- **Modern Hero Section** with smooth scrolling CTA and a CSS-crafted product showcase illustration.
- **Dynamic Product Catalog** rendered directly from JavaScript objects with category filtering (`All`, `Electronics`, `Accessories`, `Home`).
- **ID-Driven Shopping Cart** that merges duplicate additions by incrementing quantity instead of duplicating rows.
- **Real-Time Quantity Controls** (`+`, `-`, and `Remove`), removing items automatically if quantity reaches zero.
- **Accurate Price & Item Calculations** for unique products, total item quantity, per-item subtotals, and final cart total.
- **Empty Cart State** with friendly messaging and a `"Start Shopping"` CTA button.
- **Accessible Checkout Preview Modal** with Escape-key closing, backdrop click closing, focus trapping, empty-cart protection, and a demo-only order confirmation screen.
- **Non-Blocking Toast Notifications** for cart updates and validation feedback.

---

## 4. JavaScript Product Objects

All product data lives in a central `products` array inside `script.js`. Every product is identified by a unique `id` string and stores its `price` strictly as a **JavaScript number** (never a pre-formatted currency string):

```js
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
  // ...remaining product objects
];
```

Storing numeric prices makes arithmetic reliable and separates data storage from display formatting via `formatPrice(price)` using `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })`.

---

## 5. Dynamic Product Rendering

The HTML `#product-grid` element starts completely empty. On page load (`DOMContentLoaded`), `renderProducts()` iterates through the `products` array and constructs each `<article class="product-card">` safely using `document.createElement()`, `.textContent`, `.dataset.productId`, and `.appendChild()`—avoiding `innerHTML` injection.

Button clicks inside `#product-grid` are handled via **event delegation**, identifying the selected item through `button.dataset.productId` rather than array index.

---

## 6. Cart State Management

The shopping cart state is stored in a clean array of lightweight reference objects:

```js
let cart = [
  { productId: "p101", quantity: 2 },
  { productId: "p102", quantity: 1 },
];
```

- `addToCart(productId)` searches `products` by `id`. If `productId` already exists in `cart`, its `quantity` is incremented; otherwise `{ productId, quantity: 1 }` is added.
- `increaseQuantity(productId)` increments `quantity` by `1`.
- `decreaseQuantity(productId)` decrements `quantity` by `1`, or calls `removeFromCart(productId)` when quantity drops to `0`.
- `removeFromCart(productId)` filters out the matching `productId` and triggers `renderCart()` and `updateCartBadge()`.

---

## 7. Quantity Calculation

- **`calculateUniqueItems()`** returns `cart.length` (the count of distinct products in the cart).
- **`calculateCartCount()`** uses `cart.reduce((total, item) => total + item.quantity, 0)` to sum quantities across all items.

Example: 2 Wireless Headphones + 1 Smart Watch = **2 unique products** and **3 total cart items**.

---

## 8. Total Price Calculation

- **`calculateItemSubtotal(productId, quantity)`** looks up the product by `id` and multiplies `product.price * quantity`.
- **`calculateCartTotal()`** uses `cart.reduce(...)` to sum `product.price * item.quantity` across all cart entries.

Example: `(1499 × 2) + (2199 × 1) = 5197`, formatted for display as **`₹5,197`**.

---

## 9. Checkout Preview Modal

Clicking **"Proceed to Checkout"** triggers `openCheckoutModal()`:

- **Empty Cart Handling:** If `cart.length === 0`, the normal checkout summary does not open; instead, the application displays `"Your cart is empty. Add some products before checkout."`
- **Populated Cart:** Opens the accessible modal dialog listing each selected product, unit price, quantity, individual subtotal, and final total amount.
- **Demo Confirmation:** Clicking **"Confirm Demo Order"** displays `"Your demo order has been placed successfully!"` along with `"This is a practice project. No real payment has been processed."` and resets the cart cleanly.
- **Controls:** Closes via the close (`×`) button, clicking outside the dialog, clicking **"Continue Shopping"**, or pressing `Escape`.

---

## 10. Project Folder Structure

```text
hariom-shopping-cart/
│
├── index.html          # Semantic HTML5 markup and checkout modal structure
├── style.css           # Mobile-first CSS3 styles, grid/flex layouts, media queries
├── script.js           # Product objects, cart state, DOM rendering & calculations
├── README.md           # Project documentation & deployment guide
└── SUBMISSION_NOTE.md  # Official internship submission statement
```

---

## 11. How to Run Locally

1. Open the `hariom-shopping-cart` folder.
2. **Option A (Direct Open):** Double-click `index.html` to open it in any modern browser.
3. **Option B (Local Static Server — Recommended):**
   - Using Python:
     ```bash
     cd hariom-shopping-cart
     python -m http.server 5500
     ```
     Then open `http://localhost:5500` in your browser.
   - Or using VS Code **Live Server** extension: right-click `index.html` and select **Open with Live Server**.

---

## 12. GitHub Upload Instructions

1. Create a new public or private repository on [GitHub](https://github.com/new) (for example, `shopease-smart-shopping-cart`) without initializing an extra README if pushing from local.
2. Open a terminal inside the `hariom-shopping-cart` directory and run:
   ```bash
   git init
   git add .
   git commit -m "Build ShopEase Smart Shopping Cart application"
   git branch -M main
   git remote add origin https://github.com/<your-username>/shopease-smart-shopping-cart.git
   git push -u origin main
   ```
3. Refresh your GitHub repository page to verify that `index.html`, `style.css`, `script.js`, `README.md`, and `SUBMISSION_NOTE.md` are uploaded.

---

## 13. Vercel Deployment Instructions

Because ShopEase is a pure static HTML, CSS, and JavaScript application, **no build step or external dependencies are required**:

1. Sign in to [Vercel](https://vercel.com/) with your GitHub account.
2. Click **Add New... -> Project**.
3. Select and **Import** your `shopease-smart-shopping-cart` GitHub repository.
4. In **Configure Project**:
   - **Framework Preset:** `Other`
   - **Root Directory:** `./` (if `index.html` is at the repository root; or `hariom-shopping-cart` if you pushed the parent folder)
   - **Build Command:** Leave empty / disabled (no build required)
   - **Output Directory:** Leave default (`.`)
5. Click **Deploy**.
6. Once deployment completes, open the generated `.vercel.app` URL and verify that:
   - All 6 products load dynamically.
   - Adding, incrementing, decrementing, and removing items updates the badge and totals accurately.
   - The checkout preview modal opens, closes with `Escape`, and confirms demo orders properly on desktop and mobile.
