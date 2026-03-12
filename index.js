const express = require("express");
const axios = require("axios");
const app = express();
const PORT = 3000;

// Set up middleware
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");

// Routes
app.get("/", (req, res) => {
  res.render("index", {
    cocktails: [],
    searchTerm: "",
    filterTerm: "",
    error: null
  });
});

// Search for cocktails by name
app.post("/search", async (req, res) => {
  const cocktailName = req.body.cocktailName;

  try {
    const response = await axios.get(
      `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${cocktailName}`
    );

    const cocktails = Array.isArray(response.data.drinks) ? response.data.drinks : [];

    res.render("index", {
      cocktails,
      error: cocktails.length === 0 ? `No cocktails found with the name "${cocktailName}". Try another search term!` : null,
      searchTerm: cocktailName,
      filterTerm: ""
    });
  } catch (error) {
    res.render("index", {
      cocktails: [],
      error: "Something went wrong while fetching cocktail data. Please try again.",
      searchTerm: cocktailName,
      filterTerm: ""
    });
  }
});

// Filter cocktails by ingredient
// app.post("/filter", async (req, res) => {
//   const ingredient = req.body.ingredient;

//   try {
//     const response = await axios.get(
//       `https://www.thecocktaildb.com/api/json/v1/1/filter.php?i=${ingredient}`
//     );

//     const cocktails = Array.isArray(response.data.drinks) ? response.data.drinks : [];

//     res.render("index", {
//       cocktails,
//       error: cocktails.length === 0 ? `No cocktails found with the ingredient "${ingredient}". Try another ingredient!` : null,
//       searchTerm: "",
//       filterTerm: ingredient
//     });
//   } catch (error) {
//     res.render("index", {
//       cocktails: [],
//       error: "Something went wrong while filtering cocktails. Please try again.",
//       searchTerm: "",
//       filterTerm: ingredient
//     });
//   }
// });
app.post("/filter", async (req, res) => {
  const rawInput = req.body.ingredient;
  const ingredient = rawInput.split(",")[0].trim(); // Only take the first ingredient

  try {
    const response = await axios.get(
      `https://www.thecocktaildb.com/api/json/v1/1/filter.php?i=${ingredient}`
    );

    const cocktails = Array.isArray(response.data.drinks) ? response.data.drinks : [];

    res.render("index", {
      cocktails,
      error: cocktails.length === 0 ? `No cocktails found with the ingredient "${ingredient}". Try another!` : null,
      searchTerm: "",
      filterTerm: ingredient
    });
  } catch (error) {
    // res.render("index", {
    //   cocktails: [],
    //   error: "Something went wrong while filtering cocktails. Please try again.",
    //   searchTerm: "",
    //   filterTerm: ingredient
    // });
    res.render('index', {
  cocktails: [], // or valid cocktail data,
  searchTerm: req.query.cocktailName || '',
  filterTerm: req.query.ingredient || ''
});

  }
});

// Get cocktail details by ID
app.get("/cocktail/:id", async (req, res) => {
  const cocktailId = req.params.id;

  try {
    const response = await axios.get(
      `https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${cocktailId}`
    );

    if (response.data.drinks && response.data.drinks.length > 0) {
      const cocktail = response.data.drinks[0];

      const ingredients = [];
      for (let i = 1; i <= 15; i++) {
        const ingredient = cocktail[`strIngredient${i}`];
        const measure = cocktail[`strMeasure${i}`];
        if (ingredient) {
          ingredients.push({
            name: ingredient,
            measure: measure || "to taste"
          });
        }
      }

      res.render("recipe", {
        cocktail,
        ingredients
      });
    } else {
      res.render("index", {
        cocktails: [],
        error: "Cocktail not found!",
        searchTerm: "",
        filterTerm: ""
      });
    }
  } catch (error) {
    res.render("index", {
      cocktails: [],
      error: "Something went wrong while fetching cocktail details. Please try again.",
      searchTerm: "",
      filterTerm: ""
    });
  }
});

// Get random cocktail
app.get("/random", async (req, res) => {
  try {
    const response = await axios.get(
      "https://www.thecocktaildb.com/api/json/v1/1/random.php"
    );

    if (response.data.drinks && response.data.drinks.length > 0) {
      const cocktail = response.data.drinks[0];

      const ingredients = [];
      for (let i = 1; i <= 15; i++) {
        const ingredient = cocktail[`strIngredient${i}`];
        const measure = cocktail[`strMeasure${i}`];
        if (ingredient) {
          ingredients.push({
            name: ingredient,
            measure: measure || "to taste"
          });
        }
      }

      res.render("random", {
        cocktail,
        ingredients
      });
    } else {
      res.render("index", {
        cocktails: [],
        error: "Could not fetch a random cocktail. Please try again.",
        searchTerm: "",
        filterTerm: ""
      });
    }
  } catch (error) {
    res.render("index", {
      cocktails: [],
      error: "Something went wrong while fetching a random cocktail. Please try again.",
      searchTerm: "",
      filterTerm: ""
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
