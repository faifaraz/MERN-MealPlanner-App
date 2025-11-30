import React, { useState, useEffect } from "react";
import "../styles/Addrecipe.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useLocation, useNavigate } from "react-router-dom";

const EditRecipe = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const recipeFromState = location.state?.recipe;

  // ✅ initial state – safe for hooks
  const [recipe, setRecipe] = useState({
    _id: recipeFromState?._id || "",
    title: recipeFromState?.title || "",
    ingredients:
      Array.isArray(recipeFromState?.ingredients) &&
      recipeFromState.ingredients.length > 0
        ? recipeFromState.ingredients
        : [""],
    instructions: recipeFromState?.instructions || "",
    imageUrl: recipeFromState?.imageUrl || "",
  });

  // ✅ if someone opens /editRecipe directly without state
  useEffect(() => {
    if (!recipeFromState) {
      toast.error("No recipe selected to edit");
      setTimeout(() => {
        navigate("/recipes");
      }, 1500);
    }
  }, [recipeFromState, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setRecipe({
      ...recipe,
      [name]: value,
    });
  };

  const handleAddIngredient = () => {
    const lastIngredient = recipe.ingredients[recipe.ingredients.length - 1];
    if (lastIngredient !== "") {
      setRecipe({
        ...recipe,
        ingredients: [...recipe.ingredients, ""],
      });
    }
  };

  const handleIngredientChange = (index, value) => {
    const updatedIngredients = [...recipe.ingredients];
    updatedIngredients[index] = value;
    setRecipe({
      ...recipe,
      ingredients: updatedIngredients,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nonEmptyIngredients = recipe.ingredients.filter(
      (ingredient) => ingredient.trim() !== ""
    );

    if (nonEmptyIngredients.length === 0) {
      toast.warn("Please provide at least one non-empty ingredient.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:2000/auth/recipe/${recipe._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...recipe,
            ingredients: nonEmptyIngredients,
          }),
        }
      );

      if (response.ok) {
        toast.success("Recipe updated successfully");

        // ⭐ redirect after a small delay to let toast show
        setTimeout(() => {
          navigate("/recipes");
        }, 2000);
      } else {
        toast.error("Failed to update recipe");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred while updating the recipe");
    }
  };

  // If no recipeFromState, effect above will redirect, so we can show nothing / loading
  if (!recipeFromState) {
    return (
      <div className="add-recipe">
        <h2>Loading...</h2>
        <ToastContainer />
      </div>
    );
  }

  return (
    <div className="add-recipe">
      <h2>Edit Recipe</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Title:</label>
          <input
            type="text"
            name="title"
            value={recipe.title}
            onChange={handleInputChange}
          />
        </div>

        <div>
          <label>Ingredients:</label>
          {recipe.ingredients.map((ingredient, index) => (
            <input
              type="text"
              key={index}
              value={ingredient}
              onChange={(e) => handleIngredientChange(index, e.target.value)}
            />
          ))}
          <button type="button" onClick={handleAddIngredient}>
            Add Ingredient
          </button>
        </div>

        <div>
          <label>Instructions:</label>
          <textarea
            name="instructions"
            value={recipe.instructions}
            onChange={handleInputChange}
          />
        </div>

        <div>
          <label>Image URL:</label>
          <input
            type="text"
            name="imageUrl"
            value={recipe.imageUrl}
            onChange={handleInputChange}
          />
        </div>

        <div>
          <button type="submit">Save Changes</button>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default EditRecipe;
