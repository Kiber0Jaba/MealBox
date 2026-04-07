// ---------- БАЗА РЕЦЕПТОВ (с ингредиентами) ----------
let recipes = {
    my: [
        { id: 1, name: "Овсянка с ягодами", icon: "🥣", ingredients: ["Овсяные хлопья", "Молоко", "Ягоды"], liked: false, disliked: false },
        { id: 2, name: "Куриный суп", icon: "🍲", ingredients: ["Курица", "Картофель", "Морковь", "Лук"], liked: false, disliked: false }
    ],
    common: [
        { id: 101, name: "Греческий салат", icon: "🥗", ingredients: ["Огурцы", "Помидоры", "Фета", "Оливки"], liked: false, disliked: false },
        { id: 102, name: "Лосось на пару", icon: "🐟", ingredients: ["Лосось", "Лимон", "Укроп"], liked: false, disliked: false },
        { id: 103, name: "Творожная запеканка", icon: "🍰", ingredients: ["Творог", "Яйца", "Сахар", "Манка"], liked: false, disliked: false }
    ]
};

let meals = {
    breakfast: [],
    lunch: [],
    dinner: []
};

let shoppingCart = {};
let currentSection = "menu";
let activeRecipeTab = "my";

// ---------- ЗАГРУЗКА / СОХРАНЕНИЕ ----------
function loadData() {
    const savedRecipes = localStorage.getItem("mealbox_recipes");
    if (savedRecipes) recipes = JSON.parse(savedRecipes);
    const savedMeals = localStorage.getItem("mealbox_meals");
    if (savedMeals) meals = JSON.parse(savedMeals);
    rebuildShoppingCart();
}

function saveRecipes() {
    localStorage.setItem("mealbox_recipes", JSON.stringify(recipes));
}

function saveMeals() {
    localStorage.setItem("mealbox_meals", JSON.stringify(meals));
    rebuildShoppingCart();
    saveCart();
    if (currentSection === "cart") renderCart();
}

function saveCart() {
    localStorage.setItem("mealbox_cart", JSON.stringify(shoppingCart));
}

function rebuildShoppingCart() {
    const newCart = {};
    const allDishes = [...meals.breakfast, ...meals.lunch, ...meals.dinner];
    for (const dish of allDishes) {
        if (dish.ingredients) {
            dish.ingredients.forEach(ing => {
                newCart[ing] = (newCart[ing] || 0) + 1;
            });
        }
    }
    shoppingCart = newCart;
}

// ---------- ОТРИСОВКА МЕНЮ ----------
function renderMenu() {
    const html = `
        <h2 class="section-title">🍽️ Меню на сегодня</h2>
        <div class="menu-list">
            ${renderMealBlock("breakfast", "Завтрак", "☀️")}
            ${renderMealBlock("lunch", "Обед", "🍱")}
            ${renderMealBlock("dinner", "Ужин", "🌙")}
        </div>
    `;
    document.getElementById("app-root").innerHTML = html;
    attachMealEvents();
}

function renderMealBlock(type, title, icon) {
    const items = meals[type];
    let itemsHtml = "<ul class='meal-items'>";
    items.forEach((item, idx) => {
        itemsHtml += `
            <li>
                <span>${item.name} ${item.icon || ''}</span>
                <button class="remove-item" data-meal="${type}" data-idx="${idx}">🗑️</button>
            </li>
        `;
    });
    itemsHtml += "</ul>";
    return `
        <div class="meal-block">
            <h3>${icon} ${title}</h3>
            ${itemsHtml}
            <button class="add-meal-btn" data-meal-type="${type}">+ Добавить блюдо</button>
        </div>
    `;
}

function attachMealEvents() {
    document.querySelectorAll(".remove-item").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const meal = btn.dataset.meal;
            const idx = parseInt(btn.dataset.idx);
            if (confirm("Удалить блюдо из меню?")) {
                meals[meal].splice(idx, 1);
                saveMeals();
                renderMenu();
            }
        });
    });
    document.querySelectorAll(".add-meal-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const mealType = btn.dataset.mealType;
            openRecipePickerModal(mealType);
        });
    });
}

// ---------- МОДАЛЬНОЕ ОКНО ВЫБОРА РЕЦЕПТА (из меню) ----------
function openRecipePickerModal(mealType) {
    const oldModal = document.getElementById("dynamic-modal");
    if (oldModal) oldModal.remove();

    const allRecipes = [...recipes.my, ...recipes.common];
    if (allRecipes.length === 0) {
        alert("Нет доступных рецептов. Добавьте их в разделе Рецепты.");
        return;
    }

    const modal = document.createElement("div");
    modal.id = "dynamic-modal";
    modal.className = "modal";
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <span>Выберите блюдо для ${mealType}</span>
                <span class="close-modal">&times;</span>
            </div>
            <div class="modal-recipe-list" id="modal-recipe-list"></div>
        </div>
    `;
    document.body.appendChild(modal);

    const listContainer = modal.querySelector("#modal-recipe-list");
    listContainer.innerHTML = "";
    allRecipes.forEach(recipe => {
        const recipeDiv = document.createElement("div");
        recipeDiv.className = "modal-recipe-item";
        recipeDiv.innerHTML = `
            <span class="modal-recipe-name">${recipe.name}</span>
            <span class="modal-recipe-icon">${recipe.icon || "🍽️"}</span>
        `;
        recipeDiv.addEventListener("click", () => {
            const newDish = {
                name: recipe.name,
                id: recipe.id,
                icon: recipe.icon,
                ingredients: [...recipe.ingredients]
            };
            meals[mealType].push(newDish);
            saveMeals();
            renderMenu();
            modal.remove();
        });
        listContainer.appendChild(recipeDiv);
    });

    modal.querySelector(".close-modal").addEventListener("click", () => modal.remove());
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
}

// ---------- МОДАЛЬНОЕ ОКНО ВЫБОРА ПРИЁМА ПИЩИ (из рецептов) ----------
function openMealTypeModal(recipe) {
    const oldModal = document.getElementById("mealtype-modal");
    if (oldModal) oldModal.remove();

    const modal = document.createElement("div");
    modal.id = "mealtype-modal";
    modal.className = "modal";
    modal.innerHTML = `
        <div class="modal-content" style="text-align: center;">
            <div class="modal-header">
                <span>Куда добавить "${recipe.name}"?</span>
                <span class="close-modal">&times;</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 20px;">
                <button class="meal-option-btn" data-meal="breakfast" style="background: #d35400; color: white; padding: 12px; border: none; border-radius: 40px; font-size: 1.1rem; cursor: pointer;">☀️ Завтрак</button>
                <button class="meal-option-btn" data-meal="lunch" style="background: #d35400; color: white; padding: 12px; border: none; border-radius: 40px; font-size: 1.1rem; cursor: pointer;">🍱 Обед</button>
                <button class="meal-option-btn" data-meal="dinner" style="background: #d35400; color: white; padding: 12px; border: none; border-radius: 40px; font-size: 1.1rem; cursor: pointer;">🌙 Ужин</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    modal.querySelectorAll(".meal-option-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const mealType = btn.dataset.meal;
            const newDish = {
                name: recipe.name,
                id: recipe.id,
                icon: recipe.icon,
                ingredients: [...recipe.ingredients]
            };
            meals[mealType].push(newDish);
            saveMeals();
            alert(`✅ "${recipe.name}" добавлен в ${mealType}`);
            modal.remove();
            // Если текущий раздел - меню, обновим его
            if (currentSection === "menu") renderMenu();
        });
    });

    modal.querySelector(".close-modal").addEventListener("click", () => modal.remove());
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
}

// ---------- РАЗДЕЛ РЕЦЕПТОВ ----------
function renderRecipes() {
    const html = `
        <div class="tabs">
            <button class="tab-btn ${activeRecipeTab === 'my' ? 'active' : ''}" data-tab="my">МОИ РЕЦЕПТЫ</button>
            <button class="tab-btn ${activeRecipeTab === 'common' ? 'active' : ''}" data-tab="common">ОБЩИЕ РЕЦЕПТЫ</button>
        </div>
        <div class="recipe-list" id="recipe-list-container"></div>
    `;
    document.getElementById("app-root").innerHTML = html;
    renderRecipeList();
    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            activeRecipeTab = e.target.dataset.tab;
            renderRecipes();
        });
    });
}

function renderRecipeList() {
    const container = document.getElementById("recipe-list-container");
    const source = activeRecipeTab === "my" ? recipes.my : recipes.common;
    if (!source.length) {
        container.innerHTML = "<p>Нет рецептов. Добавьте свои.</p>";
        return;
    }
    let cardsHtml = "";
    source.forEach((recipe, idx) => {
        cardsHtml += `
            <div class="recipe-card" data-recipe-idx="${idx}" data-recipe-type="${activeRecipeTab}">
                <div class="recipe-image">${recipe.icon || "📄"}</div>
                <div class="recipe-info">${recipe.name}</div>
                <div class="actions">
                    ${activeRecipeTab === 'my' ? '<button class="icon-btn edit-recipe">✎</button>' : ''}
                    <button class="icon-btn like-btn ${recipe.liked ? 'active-like' : ''}">👍</button>
                    <button class="icon-btn dislike-btn ${recipe.disliked ? 'active-dislike' : ''}">👎</button>
                    <button class="icon-btn add-to-meal">+</button>
                </div>
            </div>
        `;
    });
    container.innerHTML = cardsHtml;

    // Лайки
    document.querySelectorAll(".like-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const card = btn.closest(".recipe-card");
            const idx = parseInt(card.dataset.recipeIdx);
            const type = card.dataset.recipeType;
            const recipe = type === "my" ? recipes.my[idx] : recipes.common[idx];
            if (recipe.disliked) recipe.disliked = false;
            recipe.liked = !recipe.liked;
            saveRecipes();
            renderRecipeList();
        });
    });
    // Дизлайки
    document.querySelectorAll(".dislike-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const card = btn.closest(".recipe-card");
            const idx = parseInt(card.dataset.recipeIdx);
            const type = card.dataset.recipeType;
            const recipe = type === "my" ? recipes.my[idx] : recipes.common[idx];
            if (recipe.liked) recipe.liked = false;
            recipe.disliked = !recipe.disliked;
            saveRecipes();
            renderRecipeList();
        });
    });
    // Добавить в меню (открываем модальное окно выбора приёма пищи)
    document.querySelectorAll(".add-to-meal").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const card = btn.closest(".recipe-card");
            const idx = parseInt(card.dataset.recipeIdx);
            const type = card.dataset.recipeType;
            const recipe = type === "my" ? recipes.my[idx] : recipes.common[idx];
            openMealTypeModal(recipe);
        });
    });
    // Редактирование своих рецептов
    if (activeRecipeTab === "my") {
        document.querySelectorAll(".edit-recipe").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const card = btn.closest(".recipe-card");
                const idx = parseInt(card.dataset.recipeIdx);
                const newName = prompt("Новое название рецепта:", recipes.my[idx].name);
                if (newName && newName.trim()) {
                    recipes.my[idx].name = newName.trim();
                    saveRecipes();
                    renderRecipeList();
                }
            });
        });
    }
}

// ---------- КОРЗИНА ----------
function renderCart() {
    let itemsHtml = "";
    for (const [product, qty] of Object.entries(shoppingCart)) {
        itemsHtml += `
            <li>
                <input type="checkbox" class="cart-checkbox" data-product="${product}">
                ${product} — ${qty} шт.
            </li>
        `;
    }
    if (!itemsHtml) itemsHtml = "<li>Корзина пуста. Добавьте блюда в меню.</li>";
    const html = `
        <h2 class="section-title">🛒 Список покупок</h2>
        <div class="cart-category">
            <ul class="cart-items" id="cart-items-list">
                ${itemsHtml}
            </ul>
        </div>
        <button id="clear-cart">Очистить корзину</button>
    `;
    document.getElementById("app-root").innerHTML = html;
    const savedChecks = JSON.parse(localStorage.getItem("mealbox_cart_checks") || "{}");
    document.querySelectorAll(".cart-checkbox").forEach(cb => {
        const prod = cb.dataset.product;
        if (savedChecks[prod]) cb.checked = true;
        cb.addEventListener("change", (e) => {
            savedChecks[prod] = e.target.checked;
            localStorage.setItem("mealbox_cart_checks", JSON.stringify(savedChecks));
        });
    });
    document.getElementById("clear-cart").addEventListener("click", () => {
        if (confirm("Очистить всю корзину?")) {
            shoppingCart = {};
            saveCart();
            renderCart();
        }
    });
}

// ---------- КОНТАКТЫ ----------
function renderContact() {
    const html = `
        <h2 class="section-title">📧 Обратная связь</h2>
        <div class="contact-form">
            <div class="form-group">
                <label>Ваше имя</label>
                <input type="text" id="contact-name" placeholder="Иван Иванов">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="contact-email" placeholder="ivan@example.com">
            </div>
            <div class="form-group">
                <label>Сообщение</label>
                <textarea id="contact-message" rows="4" placeholder="Пожелания, вопросы..."></textarea>
            </div>
            <button type="submit" id="submit-contact">Отправить</button>
            <div id="contact-success" class="success-msg hidden">Спасибо! Мы свяжемся с вами.</div>
        </div>
    `;
    document.getElementById("app-root").innerHTML = html;
    document.getElementById("submit-contact").addEventListener("click", () => {
        const name = document.getElementById("contact-name").value.trim();
        const email = document.getElementById("contact-email").value.trim();
        const msg = document.getElementById("contact-message").value.trim();
        if (!name || !email || !msg) {
            alert("Заполните все поля!");
            return;
        }
        if (!email.includes("@") || !email.includes(".")) {
            alert("Введите корректный email");
            return;
        }
        const successDiv = document.getElementById("contact-success");
        successDiv.classList.remove("hidden");
        setTimeout(() => successDiv.classList.add("hidden"), 3000);
        document.getElementById("contact-name").value = "";
        document.getElementById("contact-email").value = "";
        document.getElementById("contact-message").value = "";
    });
}

// ---------- НАВИГАЦИЯ ----------
function switchSection(section) {
    currentSection = section;
    document.querySelectorAll(".nav-item").forEach(btn => {
        if (btn.dataset.section === section) btn.classList.add("active");
        else btn.classList.remove("active");
    });
    if (section === "menu") renderMenu();
    else if (section === "recipes") renderRecipes();
    else if (section === "cart") renderCart();
    else if (section === "contact") renderContact();
}

// ---------- КНОПКА НАВЕРХ ----------
function initScrollTop() {
    const btn = document.getElementById("scrollTopBtn");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 300) btn.style.display = "flex";
        else btn.style.display = "none";
    });
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

// ---------- СТАРТ ----------
document.addEventListener("DOMContentLoaded", () => {
    loadData();
    initScrollTop();
    switchSection("menu");
    document.querySelectorAll(".nav-item").forEach(btn => {
        btn.addEventListener("click", (e) => {
            switchSection(e.currentTarget.dataset.section);
        });
    });
});