(() => {
  "use strict";

  const cart = new Map();

  const bookCards = Array.from(document.querySelectorAll(".book-card"));
  const searchInput = document.getElementById("book-search");
  const noResultsMsg = document.getElementById("no-results-msg");
  const cartItemsList = document.getElementById("cart-items");
  const cartEmptyState = document.getElementById("cart-empty");
  const cartTotalEl = document.getElementById("cart-total");
  const cartItemCountEl = document.getElementById("cart-item-count");
  const headerCartCountEl = document.getElementById("header-cart-count");
  const clearCartBtn = document.getElementById("clear-cart-btn");

  /**
   * Formats a numeric dollar amount as a currency string (e.g., "$64.99").
   */
  function formatPrice(amount) {
    return `$${amount.toFixed(2)}`;
  }

  /**
   * Calculates total quantity and total price across all items in the cart.
   * Uses integer cents to avoid floating-point drift.
   */
  function calculateCartSummary() {
    let totalItems = 0;
    let totalCents = 0;

    for (const item of cart.values()) {
      totalItems += item.quantity;
      totalCents += Math.round(item.price * 100) * item.quantity;
    }

    return {
      totalItems,
      totalPrice: totalCents / 100,
    };
  }

  /**
   * Adds one copy of a book to the cart and refreshes the cart UI.
   */
  function addToCart(book) {
    const existing = cart.get(book.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.set(book.id, { ...book, quantity: 1 });
    }
    updateCart();
  }

  /**
   * Removes a book completely from the cart and refreshes the cart UI.
   */
  function removeFromCart(bookId) {
    cart.delete(bookId);
    updateCart();
  }

  /**
   * Adjusts a book's quantity in the cart by delta (+1 or -1).
   */
  function updateQuantity(bookId, delta) {
    const item = cart.get(bookId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      cart.delete(bookId);
    }
    updateCart();
  }

  /**
   * Empties all items from the cart and refreshes the cart UI.
   */
  function clearCart() {
    cart.clear();
    updateCart();
  }

  /**
   * Creates a DOM list item element for a single book in the cart.
   */
  function createCartItemElement(item) {
    const li = document.createElement("li");
    li.className = "cart-item";

    const topRow = document.createElement("div");
    topRow.className = "cart-item-top";

    const details = document.createElement("div");
    const title = document.createElement("p");
    title.className = "cart-item-title";
    title.textContent = item.title;

    const meta = document.createElement("p");
    meta.className = "cart-item-author";
    meta.textContent = `${item.author} • ${formatPrice(item.price)} each`;

    details.append(title, meta);

    const subtotal = document.createElement("span");
    subtotal.className = "cart-item-subtotal";
    subtotal.textContent = formatPrice(item.price * item.quantity);

    topRow.append(details, subtotal);

    const controlsRow = document.createElement("div");
    controlsRow.className = "cart-item-controls";

    const qtyControls = document.createElement("div");
    qtyControls.className = "qty-controls";

    const decreaseBtn = document.createElement("button");
    decreaseBtn.type = "button";
    decreaseBtn.className = "qty-btn";
    decreaseBtn.setAttribute("aria-label", `Decrease quantity of ${item.title}`);
    decreaseBtn.textContent = "−";
    decreaseBtn.addEventListener("click", () => updateQuantity(item.id, -1));

    const qtyValue = document.createElement("span");
    qtyValue.className = "qty-value";
    qtyValue.textContent = String(item.quantity);

    const increaseBtn = document.createElement("button");
    increaseBtn.type = "button";
    increaseBtn.className = "qty-btn";
    increaseBtn.setAttribute("aria-label", `Increase quantity of ${item.title}`);
    increaseBtn.textContent = "+";
    increaseBtn.addEventListener("click", () => updateQuantity(item.id, 1));

    qtyControls.append(decreaseBtn, qtyValue, increaseBtn);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-btn";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => removeFromCart(item.id));

    controlsRow.append(qtyControls, removeBtn);
    li.append(topRow, controlsRow);
    return li;
  }

  /**
   * Re-renders the cart section and updates counts and total price.
   */
  function updateCart() {
    cartItemsList.innerHTML = "";

    for (const item of cart.values()) {
      cartItemsList.appendChild(createCartItemElement(item));
    }

    const { totalItems, totalPrice } = calculateCartSummary();
    const isEmpty = totalItems === 0;

    cartEmptyState.classList.toggle("hidden", !isEmpty);
    clearCartBtn.disabled = isEmpty;

    cartTotalEl.textContent = formatPrice(totalPrice);
    cartItemCountEl.textContent = `${totalItems} ${totalItems === 1 ? "item" : "items"}`;
    headerCartCountEl.textContent = String(totalItems);
  }

  /**
   * Briefly shows visual confirmation on the clicked Add to Cart button.
   */
  function flashAddedFeedback(button) {
    button.textContent = "Added!";
    button.classList.add("added");
    clearTimeout(button._feedbackTimer);
    button._feedbackTimer = setTimeout(() => {
      button.textContent = "Add to Cart";
      button.classList.remove("added");
    }, 800);
  }

  // Bind Add to Cart buttons on every book card
  for (const card of bookCards) {
    const addBtn = card.querySelector(".add-to-cart-btn");
    if (!addBtn) continue;

    const book = {
      id: card.dataset.id,
      title: card.dataset.title,
      author: card.dataset.author,
      price: Number(card.dataset.price),
    };

    addBtn.addEventListener("click", () => {
      addToCart(book);
      flashAddedFeedback(addBtn);
    });
  }

  // Bind Clear Cart button
  clearCartBtn.addEventListener("click", clearCart);

  // Filter catalog books by title or author
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;

      for (const card of bookCards) {
        const title = (card.dataset.title || "").toLowerCase();
        const author = (card.dataset.author || "").toLowerCase();
        const matches = title.includes(query) || author.includes(query);
        card.classList.toggle("hidden", !matches);
        if (matches) visibleCount += 1;
      }

      noResultsMsg.classList.toggle("hidden", visibleCount > 0);
    });
  }

  // Initialize cart view
  updateCart();
})();
