const BASE_URL = "https://nutriplan-api.vercel.app/api/meals";

async function request(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

export async function getCategories() {
  const data = await request(`${BASE_URL}/categories`);
  return data.results; 
}

export async function searchMeals(query = "", page = 1, limit = 25) {
  const data = await request(
    `${BASE_URL}/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
  );
  return data.results; 
}

export async function filterMeals({ category, area, ingredient, page = 1, limit = 25 }) {
  const params = new URLSearchParams({ page, limit });
  if (category) params.append("category", category);
  if (area) params.append("area", area);
  if (ingredient) params.append("ingredient", ingredient);

  const data = await request(`${BASE_URL}/filter?${params.toString()}`);
  return data.results; 
}

export async function getMealById(id) {
  const data = await request(`${BASE_URL}/${id}`);
  return data.result; 
}

export async function searchProducts(query) {
  if (!query) return [];
  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=24`;
    const res = await fetch(url);
    const data = await res.json();
    return data.products.map(p => ({
      id: p.code,
      name: p.product_name || "Unknown Product",
      brand: p.brands || "Generic",
      thumbnail: p.image_front_small_url || "https://via.placeholder.com/150",
      nutriscore: p.nutriscore_grade || "n/a",
      nutrients: {
        calories: Math.round(p.nutriments["energy-kcal_100g"] || 0),
        protein: Math.round(p.nutriments.proteins_100g || 0),
        carbs: Math.round(p.nutriments.carbohydrates_100g || 0),
        fat: Math.round(p.nutriments.fat_100g || 0)
      }
    }));
  } catch (error) {
    console.error("Search error:", error);
    return [];
  }
}