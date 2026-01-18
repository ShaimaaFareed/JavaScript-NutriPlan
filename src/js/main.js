import { 
    getCategories, searchMeals, filterMeals, getMealById, searchProducts 
} from "./api/mealdb.js";

import { appState } from "./state/appState.js";

import { 
    showLoadingOverlay, hideLoadingOverlay, renderCategories, 
    renderMeals, updateRecipesCount, renderMealDetails, 
    renderError, renderFoodLogTable, renderProducts 
} from "./ui/components.js";

const categoriesGrid = document.getElementById("categories-grid");
const recipesGrid = document.getElementById("recipes-grid");
const mealDetailsSection = document.getElementById("meal-details");
const backBtn = document.getElementById("back-to-meals-btn");
const searchInput = document.getElementById("search-input");
const searchSection = document.getElementById("search-filters-section");
const categoriesSection = document.getElementById("meal-categories-section");
const mealsSection = document.getElementById("all-recipes-section");
const foodlogSection = document.getElementById("foodlog-section");
const productsSection = document.getElementById("products-section");
const productsGrid = document.getElementById("products-grid");

const navLinks = document.querySelectorAll(".nav-link");
const headerTitle = document.querySelector("#header h1");

function hideAllSections() {
    [mealsSection, mealDetailsSection, foodlogSection, searchSection, categoriesSection, productsSection]
    .forEach(s => s?.classList.add("hidden"));
}

function showPage(page, addHistory = true) {
    hideAllSections();
    
    if (addHistory) {
        history.pushState({ page: page }, "", `#${page}`);
    }

    if (page === "meals") {
        [searchSection, categoriesSection, mealsSection].forEach(s => s?.classList.remove("hidden"));
        headerTitle.textContent = "Meals & Recipes";
    } else if (page === "products") {
        productsSection?.classList.remove("hidden");
        headerTitle.textContent = "Product Scanner";
    } else if (page === "foodlog") {
        foodlogSection?.classList.remove("hidden");
        headerTitle.textContent = "Your Food Log";
        refreshFoodLog();
    }
    
    setActiveNav(page);
    window.scrollTo(0, 0);
}

function setActiveNav(page) {
    navLinks.forEach(link => {
        const isActive = link.dataset.page === page;
        link.classList.toggle("bg-emerald-50", isActive);
        link.classList.toggle("text-emerald-700", isActive);
    });
}

async function handleProductSearch(query) {
    if (!query) return;
    showLoadingOverlay();
    try {
        const products = await searchProducts(query);
        
        appState.lastProductResults = products; 
        
        renderProducts(products, productsGrid);
        
        const countEl = document.getElementById("products-count");
        if (countEl) countEl.textContent = `${products.length} products found`;
        
        resetNutriFilters();

    } catch (err) {
        renderError(productsGrid, "Failed to load products");
    }
    hideLoadingOverlay();
}

document.querySelectorAll('.area-filter-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        const area = btn.dataset.area;

        document.querySelectorAll('.area-filter-btn').forEach(b => {
            b.classList.remove('bg-emerald-600', 'text-white');
            b.classList.add('bg-gray-100', 'text-gray-700');
        });
        btn.classList.add('bg-emerald-600', 'text-white');
        btn.classList.remove('bg-gray-100', 'text-gray-700');

        showLoadingOverlay();
        try {
            let meals;
            if (area === "all") {
                meals = await searchMeals(""); 
            } else {
                meals = await filterMeals({ area: area });
            }

            renderMeals(meals.slice(0, 25), recipesGrid);
            updateRecipesCount(meals.length);
            
            headerTitle.textContent = area === "all" ? "Meals & Recipes" : `${area} Cuisine`;
            
        } catch (err) {
            renderError(recipesGrid, `No ${area} recipes found.`);
        }
        hideLoadingOverlay();
    });
});

function resetNutriFilters() {
    document.querySelectorAll('.nutri-score-filter').forEach(b => {
        b.classList.remove('bg-emerald-600', 'text-white');
    });
    const allBtn = document.querySelector('.nutri-score-filter[data-grade=""]');
    if (allBtn) allBtn.classList.add('bg-emerald-600', 'text-white');
}

window.quickLogProduct = (encodedData) => {
    const product = JSON.parse(decodeURIComponent(encodedData));
    const logs = JSON.parse(localStorage.getItem("nutriplan_log") || "[]");
    
    logs.push({
        logId: Date.now().toString(),
        name: product.name,
        thumbnail: product.thumbnail,
        calories: parseFloat(product.nutrients.calories) || 0,
        protein: parseFloat(product.nutrients.protein) || 0,
        carbs: parseFloat(product.nutrients.carbs) || 0,
        fat: parseFloat(product.nutrients.fat) || 0,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    localStorage.setItem("nutriplan_log", JSON.stringify(logs));
    alert(`${product.name} added to your log!`);
    updateDashboardStats();
};

function updateDashboardStats() {
    const logs = JSON.parse(localStorage.getItem("nutriplan_log") || "[]");
    const today = new Date().toLocaleDateString();
    const todaysMeals = logs.filter(m => m.date === today);

    const totals = todaysMeals.reduce((acc, m) => {
        acc.calories += parseFloat(m.calories) || 0;
        acc.protein += parseFloat(m.protein) || 0;
        acc.carbs += parseFloat(m.carbs) || 0;
        acc.fat += parseFloat(m.fat) || 0;
        return acc;
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

    const updateUI = (type, current, goal, unit) => {
        const textEl = document.getElementById(`stat-${type}-text`);
        const barEl = document.getElementById(`stat-${type}-bar`);
        
        if (textEl) {
            textEl.textContent = `${Math.round(current)} / ${goal} ${unit}`;
        }
        
        if (barEl) {
            const percentage = Math.min((current / goal) * 100, 100);
            barEl.style.width = `${percentage}%`;
        }
    };

    updateUI('calories', totals.calories, 2000, 'kcal');
    updateUI('protein', totals.protein, 50, 'g');
    updateUI('carbs', totals.carbs, 250, 'g');
    updateUI('fat', totals.fat, 65, 'g');
}

function refreshFoodLog() {
    const logs = JSON.parse(localStorage.getItem("nutriplan_log") || "[]");
    const today = new Date().toLocaleDateString();
    renderFoodLogTable(logs.filter(m => m.date === today));
    updateDashboardStats();
}

window.deleteLog = (logId) => {
    let logs = JSON.parse(localStorage.getItem("nutriplan_log") || "[]");
    
    logs = logs.filter(m => String(m.logId) !== String(logId));
    
    localStorage.setItem("nutriplan_log", JSON.stringify(logs));
    
    refreshFoodLog();
};

document.getElementById("search-product-btn")?.addEventListener("click", () => {
    handleProductSearch(document.getElementById("product-search-input").value);
});

document.getElementById("lookup-barcode-btn")?.addEventListener("click", () => {
    handleProductSearch(document.getElementById("barcode-input").value);
});

navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        showPage(link.dataset.page);
    });
});

recipesGrid?.addEventListener("click", async (e) => {
    const card = e.target.closest(".recipe-card");
    if (card) {
        showLoadingOverlay();
        const meal = await getMealById(card.dataset.id);
        appState.selectedMeal = meal;
        hideAllSections();
        mealDetailsSection.classList.remove("hidden");
        renderMealDetails(meal, mealDetailsSection);
        hideLoadingOverlay();
        window.scrollTo(0,0);
    }
});

categoriesGrid?.addEventListener("click", async (e) => {
    const card = e.target.closest(".category-card");
    if (card) {
        showLoadingOverlay();
        const meals = await filterMeals({ category: card.dataset.category });
        renderMeals(meals.slice(0, 25), recipesGrid);
        hideLoadingOverlay();
    }
});

searchInput?.addEventListener("input", async (e) => {
    const meals = await searchMeals(e.target.value);
    renderMeals(meals.slice(0, 25), recipesGrid);
});

backBtn?.addEventListener("click", () => showPage("meals"));

document.addEventListener("click", (e) => {
    if (e.target.closest("#log-meal-btn")) {
        const meal = appState.selectedMeal;
        const logs = JSON.parse(localStorage.getItem("nutriplan_log") || "[]");
        logs.push({
            logId: Date.now().toString(),
            name: meal.name,
            thumbnail: meal.thumbnail,
            calories: parseFloat(meal.nutrients.calories) || 0,
            protein: parseFloat(meal.nutrients.protein) || 0,
            carbs: parseFloat(meal.nutrients.carbs) || 0,
            fat: parseFloat(meal.nutrients.fat) || 0,
            date: new Date().toLocaleDateString(),
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        localStorage.setItem("nutriplan_log", JSON.stringify(logs));
        alert("Success! Check your Food Log. 🥗");
        updateDashboardStats();
    }
});

window.addEventListener("popstate", (e) => {
    if (e.state && e.state.page) {
        showPage(e.state.page, false);
    } else {
        showPage("meals", false);
    }
});


document.querySelectorAll('.nutri-score-filter').forEach(btn => {
    btn.addEventListener('click', () => {
        const grade = btn.dataset.grade; 

        document.querySelectorAll('.nutri-score-filter').forEach(b => {
            b.classList.remove('bg-emerald-600', 'text-white');
            b.classList.add('bg-opacity-100'); 
        });
        btn.classList.add('bg-emerald-600', 'text-white');

        const allProducts = appState.lastProductResults || [];
        
        if (grade === "") {
            renderProducts(allProducts, productsGrid);
        } else {
            const filtered = allProducts.filter(p => p.nutriscore === grade);
            renderProducts(filtered, productsGrid);
            
            const countEl = document.getElementById("products-count");
            if (countEl) countEl.textContent = `${filtered.length} products found (Grade ${grade.toUpperCase()})`;
        }
    });
});

async function init() {
    showLoadingOverlay();
    try {
        const categories = await getCategories();
        renderCategories(categories, categoriesGrid);
        const meals = await searchMeals("");
        renderMeals(meals.slice(0, 25), recipesGrid);
        updateRecipesCount(meals.length);
        updateDashboardStats();

        const hash = window.location.hash.replace("#", "") || "meals";
        showPage(hash); 

    } catch (err) {
        console.error("Init failed:", err);
    }
    hideLoadingOverlay();
}

init();