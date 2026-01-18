export const appState = {
  currentPage: "meals",
  meals: [],
  categories: [],
  selectedMeal: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 25,
    hasMore: true,
  },
};
