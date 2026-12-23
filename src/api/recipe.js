const BASE_URL = "https://api.spoonacular.com/recipes/complexSearch"
console.log(import.meta.env)
console.log("Environment:", import.meta.env.MODE);
console.log("Spoonacular key loaded:", Boolean(import.meta.env.VITE_SPOONACULAR_KEY));
console.log(
  "Spoonacular key loaded:",
  Boolean(import.meta.env.VITE_SPOONACULAR_KEY)
);

export async function findRecipes(ingredients, maxTime){
    const params = new URLSearchParams({
        apiKey: import.meta.env.VITE_SPOONACULAR_KEY,
        includeIngredients: ingredients.join(","),
        maxReadyTime: maxTime,
        addRecipeInformation: true,
        fillIngredients: true,
        instructionsRequired: true,
        number: 3,
    })

    const response = await fetch(`${BASE_URL}?${params}`)
    if(!response.ok) throw new Error("Failed to fetch recipes")

    const data = await response.json()
    return data.results
    
}