export function showLoadingOverlay() {
    const overlay = document.getElementById("app-loading-overlay");
    if (overlay) overlay.style.display = "flex";
}

export function hideLoadingOverlay() {
    const overlay = document.getElementById("app-loading-overlay");
    if (overlay) overlay.style.display = "none";
}

export function updateRecipesCount(count) {
    const countElement = document.getElementById("recipes-count");
    if (countElement) countElement.textContent = `${count} recipes found`;
}

export function renderError(container, message = "Something went wrong") {
    container.innerHTML = `<p class="text-center py-10 text-red-500 font-bold">${message}</p>`;
}

export function renderCategories(categories, container) {
    container.innerHTML = categories.map(category => `
    <div class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
         data-category="${category.name}">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 flex items-center justify-center group-hover:scale-110 transition-transform">
          <img src="${category.thumbnail}" alt="${category.name}" class="object-contain"/>
        </div>
        <div>
          <h3 class="text-sm font-bold text-gray-900">${category.name}</h3>
        </div>
      </div>
    </div>
  `).join('');
}

export function renderMeals(meals, container) {
    container.innerHTML = meals.map(meal => `
    <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
         data-id="${meal.id}">
      <div class="relative h-48 overflow-hidden">
        <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
             src="${meal.thumbnail}" alt="${meal.name}" loading="lazy" />
        <div class="absolute bottom-3 left-3 flex gap-2">
          <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">${meal.category}</span>
          <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">${meal.area}</span>
        </div>
      </div>
      <div class="p-4 text-left">
        <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">${meal.name}</h3>
        <div class="flex items-center justify-between text-xs font-semibold">
          <span class="text-gray-900"><i class="fa-solid fa-utensils text-emerald-600 mr-1"></i> ${meal.category}</span>
          <span class="text-gray-500"><i class="fa-solid fa-globe text-blue-500 mr-1"></i> ${meal.area}</span>
        </div>
      </div>
    </div>
  `).join('');
}

export function renderMealDetails(meal, container) {
    const nutrients = {
        calories: Math.floor(Math.random() * 300) + 400,
        protein: Math.floor(Math.random() * 20) + 20,
        carbs: Math.floor(Math.random() * 30) + 40,
        fat: Math.floor(Math.random() * 15) + 10
    };
    meal.nutrients = nutrients;

    container.innerHTML = `
    <div class="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
      <div class="relative h-80 md:h-96">
        <img src="${meal.thumbnail}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
        <div class="absolute bottom-0 left-0 right-0 p-8">
          <div class="flex items-center gap-3 mb-3 text-left">
            <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${meal.category}</span>
            <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${meal.area}</span>
          </div>
          <h1 class="text-3xl md:text-4xl font-bold text-white mb-2 text-left">${meal.name}</h1>
          <div class="flex items-center gap-6 text-white/90">
            <span><i class="fa-solid fa-clock"></i> 30 min</span>
            <span><i class="fa-solid fa-fire"></i> ${nutrients.calories} cal</span>
          </div>
        </div>
      </div>
    </div>

    <div class="mb-8 flex justify-start">
      <button id="log-meal-btn" class="flex items-center gap-2 px-8 py-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 shadow-lg active:scale-95 transition-all">
        <i class="fa-solid fa-plus-circle"></i> Log This Meal
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left" dir="ltr">
      <div class="lg:col-span-2 space-y-8">
        <div class="bg-white rounded-2xl shadow-lg p-6">
          <h2 class="text-xl font-bold mb-4 text-emerald-700">Ingredients</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${meal.ingredients.map(ing => `
              <div class="p-3 bg-gray-50 rounded-xl flex justify-between border border-gray-100">
                <span class="text-gray-700">${ing.ingredient}</span>
                <span class="font-bold text-emerald-600">${ing.measure}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="bg-white rounded-2xl shadow-lg p-6">
          <h2 class="text-xl font-bold mb-4 text-emerald-700">Instructions</h2>
          <div class="space-y-4 text-gray-700 leading-relaxed">
            ${meal.instructions.map((step, i) => `<div class="flex gap-4"><span class="font-bold text-emerald-600">${i+1}.</span><p>${step}</p></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="lg:col-span-1">
        <div class="bg-white rounded-2xl shadow-lg p-6 sticky top-24 border border-gray-50">
          <h2 class="text-xl font-bold mb-6 text-gray-800">Nutrition Facts</h2>
          <div class="text-center p-6 bg-emerald-50 rounded-2xl mb-6 border border-emerald-100">
             <span class="block text-gray-500 text-xs uppercase mb-1">Total Calories</span>
             <span class="text-4xl font-black text-emerald-600">${nutrients.calories}</span>
          </div>
          <div class="space-y-5">
            ${renderMacroBar('Protein', nutrients.protein, 50, 'blue')}
            ${renderMacroBar('Carbs', nutrients.carbs, 250, 'amber')}
            ${renderMacroBar('Fat', nutrients.fat, 65, 'purple')}
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderFoodLogTable(logs) {
    const container = document.getElementById("logged-items-list");
    if (!container) return;

    if (logs.length === 0) {
        container.innerHTML = `
        <div class="text-center py-16 text-gray-400">
            <i class="fa-solid fa-utensils text-5xl mb-4"></i>
            <p class="text-lg">No meals logged today</p>
        </div>`;
        return;
    }

    container.innerHTML = logs.map(meal => `
    <div class="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-100 mb-3 shadow-sm hover:border-emerald-200 transition-all">
      <div class="flex items-center gap-4">
        <img src="${meal.thumbnail}" class="w-14 h-14 rounded-lg object-cover">
        <div class="text-left">
          <h4 class="font-bold text-gray-900 text-sm">${meal.name}</h4>
          <p class="text-[11px] text-gray-500">${meal.time} • <span class="text-emerald-600 font-bold">${meal.calories} kcal</span></p>
        </div>
      </div>
      <button onclick="window.deleteLog('${meal.logId}')" class="w-10 h-10 flex items-center justify-center text-red-400 hover:bg-red-50 hover:text-red-600 rounded-full transition-all">
        <i class="fa-solid fa-trash-can"></i>
      </button>
    </div>
  `).join('');
}

function renderMacroBar(label, value, goal, color) {
    const percent = Math.min((value / goal) * 100, 100);
    const colorMap = { blue: 'bg-blue-500', amber: 'bg-amber-500', purple: 'bg-purple-500' };
    return `
    <div>
      <div class="flex justify-between mb-1 text-xs font-bold text-gray-700">
        <span>${label}</span><span>${value}g</span>
      </div>
      <div class="w-full bg-gray-100 rounded-full h-1.5">
        <div class="${colorMap[color]} h-1.5 rounded-full" style="width: ${percent}%"></div>
      </div>
    </div>`;
}

export function renderProducts(products, container) {
    if (!container) return;
    const scoreColors = { a: 'bg-green-600', b: 'bg-lime-500', c: 'bg-yellow-500', d: 'bg-orange-500', e: 'bg-red-500' };
    
    container.innerHTML = products.map(product => `
        <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all border border-gray-100">
            <div class="relative h-40 bg-gray-50 flex items-center justify-center p-4">
                <img class="max-w-full max-h-full object-contain" src="${product.thumbnail}" alt="${product.name}" />
                <span class="absolute top-2 left-2 ${scoreColors[product.nutriscore] || 'bg-gray-400'} text-white text-[10px] font-bold px-2 py-1 rounded uppercase">
                    Score ${product.nutriscore}
                </span>
                <button onclick="window.quickLogProduct('${encodeURIComponent(JSON.stringify(product))}')" 
                        class="absolute bottom-2 right-2 w-8 h-8 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-emerald-700 active:scale-90 transition-all">
                    <i class="fa-solid fa-plus"></i>
                </button>
            </div>
            <div class="p-4 text-left">
                <p class="text-[10px] text-emerald-600 font-bold mb-1 uppercase">${product.brand}</p>
                <h3 class="font-bold text-gray-900 mb-2 line-clamp-1 text-sm">${product.name}</h3>
                <div class="grid grid-cols-2 gap-2 text-[10px]">
                    <div class="bg-gray-50 p-1 rounded">🔥 ${product.nutrients.calories} kcal</div>
                    <div class="bg-gray-50 p-1 rounded">💪 ${product.nutrients.protein}g Prot</div>
                </div>
            </div>
        </div>
    `).join('');
}