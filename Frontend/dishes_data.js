const DISHES_DATA = [
    {
        "id": 1,
        "name": "Mutton Pepper Fry",
        "restaurant": "Gardenia Restaurant",
        "category": "salads",
        "price": 1002,
        "rating": "3.6",
        "image": "Images/foods/Mutton-Pepper-Fry.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "family"
        ]
    },
    {
        "id": 2,
        "name": "Seafood Marinara From Il Padrino Coffee",
        "restaurant": "Alhambra Restaurant",
        "category": "srilankan",
        "price": 2632,
        "rating": "3.8",
        "image": "Images/foods/Seafood-Marinara-from-Il-Padrino-Coffee.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "fresh"
        ]
    },
    {
        "id": 3,
        "name": "ThaiRedCurryYellowtail",
        "restaurant": "Gardenia Restaurant",
        "category": "desserts",
        "price": 1651,
        "rating": "5.0",
        "image": "Images/foods/ThaiRedCurryYellowtail.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 4,
        "name": "Baked Stuffed Lobster",
        "restaurant": "Gardenia Restaurant",
        "category": "desserts",
        "price": 3669,
        "rating": "4.6",
        "image": "Images/foods/baked-stuffed-lobster.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "vegetarian"
        ]
    },
    {
        "id": 5,
        "name": "Biryani",
        "restaurant": "Gardenia Restaurant",
        "category": "seafood",
        "price": 3351,
        "rating": "4.2",
        "image": "Images/foods/biryani.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "family"
        ]
    },
    {
        "id": 6,
        "name": "Butter Chicken",
        "restaurant": "Alhambra Restaurant",
        "category": "italian",
        "price": 4403,
        "rating": "4.0",
        "image": "Images/foods/butter-chicken.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "fresh"
        ]
    },
    {
        "id": 7,
        "name": "Caprese",
        "restaurant": "Gardenia Restaurant",
        "category": "srilankan",
        "price": 1964,
        "rating": "3.6",
        "image": "Images/foods/caprese.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 8,
        "name": "Chicken And Potatoes",
        "restaurant": "Gardenia Restaurant",
        "category": "seafood",
        "price": 1211,
        "rating": "4.6",
        "image": "Images/foods/chicken-and-potatoes.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "fresh"
        ]
    },
    {
        "id": 9,
        "name": "Chicken Penne Pasta",
        "restaurant": "Gardenia Restaurant",
        "category": "seafood",
        "price": 2112,
        "rating": "4.0",
        "image": "Images/foods/chicken-penne-pasta.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "fresh"
        ]
    },
    {
        "id": 10,
        "name": "Chicken Vegetables",
        "restaurant": "Alhambra Restaurant",
        "category": "srilankan",
        "price": 1901,
        "rating": "4.7",
        "image": "Images/foods/chicken-vegetables.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "family"
        ]
    },
    {
        "id": 11,
        "name": "Chicken With Sauce",
        "restaurant": "Alhambra Restaurant",
        "category": "srilankan",
        "price": 3618,
        "rating": "4.3",
        "image": "Images/foods/chicken-with-sauce.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "spicy"
        ]
    },
    {
        "id": 12,
        "name": "Chocolate Cake",
        "restaurant": "Gardenia Restaurant",
        "category": "srilankan",
        "price": 3550,
        "rating": "4.9",
        "image": "Images/foods/chocolate-cake.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 13,
        "name": "Chocolate Lava Cake",
        "restaurant": "Alhambra Restaurant",
        "category": "italian",
        "price": 4687,
        "rating": "4.2",
        "image": "Images/foods/chocolate-lava-cake.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "spicy"
        ]
    },
    {
        "id": 14,
        "name": "Creamy Penne Pasta",
        "restaurant": "Gardenia Restaurant",
        "category": "seafood",
        "price": 3010,
        "rating": "4.7",
        "image": "Images/foods/creamy-penne-pasta.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "chef's pick"
        ]
    },
    {
        "id": 15,
        "name": "Egglish Bowl",
        "restaurant": "Gardenia Restaurant",
        "category": "salads",
        "price": 4238,
        "rating": "4.9",
        "image": "Images/foods/egglish-bowl.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "popular"
        ]
    },
    {
        "id": 16,
        "name": "Eggs Pepper Ratatouille",
        "restaurant": "Gardenia Restaurant",
        "category": "desserts",
        "price": 4229,
        "rating": "4.3",
        "image": "Images/foods/eggs-pepper-ratatouille.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "chef's pick"
        ]
    },
    {
        "id": 17,
        "name": "Fillet Mignon Scallops",
        "restaurant": "Alhambra Restaurant",
        "category": "salads",
        "price": 4438,
        "rating": "3.8",
        "image": "Images/foods/fillet-mignon-scallops.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "popular"
        ]
    },
    {
        "id": 18,
        "name": "Fish Dish",
        "restaurant": "Gardenia Restaurant",
        "category": "srilankan",
        "price": 5232,
        "rating": "3.5",
        "image": "Images/foods/fish-dish.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 19,
        "name": "Fish Tartine",
        "restaurant": "Alhambra Restaurant",
        "category": "salads",
        "price": 4846,
        "rating": "3.8",
        "image": "Images/foods/fish-tartine.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 20,
        "name": "Fish With Shrimp",
        "restaurant": "Alhambra Restaurant",
        "category": "seafood",
        "price": 3410,
        "rating": "4.8",
        "image": "Images/foods/fish-with-shrimp.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "spicy"
        ]
    },
    {
        "id": 21,
        "name": "Gourmet Appetizer",
        "restaurant": "Gardenia Restaurant",
        "category": "seafood",
        "price": 2529,
        "rating": "5.0",
        "image": "Images/foods/gourmet-appetizer.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "spicy"
        ]
    },
    {
        "id": 22,
        "name": "Greek Salad",
        "restaurant": "Gardenia Restaurant",
        "category": "desserts",
        "price": 2523,
        "rating": "3.6",
        "image": "Images/foods/greek-salad.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "fresh"
        ]
    },
    {
        "id": 23,
        "name": "Grilled Fish Pieces",
        "restaurant": "Alhambra Restaurant",
        "category": "srilankan",
        "price": 3212,
        "rating": "4.9",
        "image": "Images/foods/grilled-fish-pieces.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "chef's pick"
        ]
    },
    {
        "id": 24,
        "name": "Grilled Fish",
        "restaurant": "Alhambra Restaurant",
        "category": "srilankan",
        "price": 3659,
        "rating": "3.7",
        "image": "Images/foods/grilled-fish.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "vegetarian"
        ]
    },
    {
        "id": 25,
        "name": "Grilled Salmon",
        "restaurant": "Alhambra Restaurant",
        "category": "desserts",
        "price": 5012,
        "rating": "4.3",
        "image": "Images/foods/grilled-salmon.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 26,
        "name": "Grilled Sausage",
        "restaurant": "Gardenia Restaurant",
        "category": "italian",
        "price": 1066,
        "rating": "4.7",
        "image": "Images/foods/grilled-sausage.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 27,
        "name": "Lava Cake",
        "restaurant": "Alhambra Restaurant",
        "category": "seafood",
        "price": 4626,
        "rating": "3.7",
        "image": "Images/foods/lava-cake.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "spicy"
        ]
    },
    {
        "id": 28,
        "name": "Loaded Potato Skins",
        "restaurant": "Gardenia Restaurant",
        "category": "italian",
        "price": 3153,
        "rating": "4.2",
        "image": "Images/foods/loaded-potato-skins.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "popular"
        ]
    },
    {
        "id": 29,
        "name": "Lobster",
        "restaurant": "Gardenia Restaurant",
        "category": "italian",
        "price": 2305,
        "rating": "3.5",
        "image": "Images/foods/lobster.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "vegetarian"
        ]
    },
    {
        "id": 30,
        "name": "Margherita",
        "restaurant": "Alhambra Restaurant",
        "category": "italian",
        "price": 2902,
        "rating": "4.6",
        "image": "Images/foods/margherita.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "chef's pick"
        ]
    },
    {
        "id": 31,
        "name": "Meat Steak Shrimp",
        "restaurant": "Gardenia Restaurant",
        "category": "salads",
        "price": 3593,
        "rating": "4.0",
        "image": "Images/foods/meat-steak-shrimp.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "chef's pick"
        ]
    },
    {
        "id": 32,
        "name": "Pancakes",
        "restaurant": "Gardenia Restaurant",
        "category": "srilankan",
        "price": 3187,
        "rating": "3.9",
        "image": "Images/foods/pancakes.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 33,
        "name": "Pasta",
        "restaurant": "Gardenia Restaurant",
        "category": "italian",
        "price": 3837,
        "rating": "4.6",
        "image": "Images/foods/pasta.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "popular"
        ]
    },
    {
        "id": 34,
        "name": "Penne Pasta Tomato",
        "restaurant": "Gardenia Restaurant",
        "category": "salads",
        "price": 2569,
        "rating": "4.5",
        "image": "Images/foods/penne-pasta-tomato.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "fresh"
        ]
    },
    {
        "id": 35,
        "name": "Pepperoni Pizza 2",
        "restaurant": "Alhambra Restaurant",
        "category": "salads",
        "price": 5382,
        "rating": "3.7",
        "image": "Images/foods/pepperoni-pizza-2.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "popular"
        ]
    },
    {
        "id": 36,
        "name": "Pepperoni Pizza",
        "restaurant": "Alhambra Restaurant",
        "category": "srilankan",
        "price": 3976,
        "rating": "3.7",
        "image": "Images/foods/pepperoni-pizza.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 37,
        "name": "Plant Based Pork",
        "restaurant": "Alhambra Restaurant",
        "category": "italian",
        "price": 2738,
        "rating": "4.8",
        "image": "Images/foods/plant-based-pork.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "spicy"
        ]
    },
    {
        "id": 38,
        "name": "Potato Patties Topped With Beef",
        "restaurant": "Alhambra Restaurant",
        "category": "desserts",
        "price": 2058,
        "rating": "3.9",
        "image": "Images/foods/potato-patties-topped-with-beef.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "spicy"
        ]
    },
    {
        "id": 39,
        "name": "Ribeye Steak",
        "restaurant": "Gardenia Restaurant",
        "category": "seafood",
        "price": 1485,
        "rating": "3.5",
        "image": "Images/foods/ribeye-steak.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "fresh"
        ]
    },
    {
        "id": 40,
        "name": "Ribs",
        "restaurant": "Alhambra Restaurant",
        "category": "seafood",
        "price": 1505,
        "rating": "3.8",
        "image": "Images/foods/ribs.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "spicy"
        ]
    },
    {
        "id": 41,
        "name": "Salad With Lettuce Meat Sesame Seeds Sauce 141793 1253",
        "restaurant": "Alhambra Restaurant",
        "category": "salads",
        "price": 4015,
        "rating": "4.5",
        "image": "Images/foods/salad-with-lettuce-meat-sesame-seeds-sauce_141793-1253.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "popular"
        ]
    },
    {
        "id": 42,
        "name": "Seafood Pasta",
        "restaurant": "Gardenia Restaurant",
        "category": "salads",
        "price": 2203,
        "rating": "4.1",
        "image": "Images/foods/seafood-pasta.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 43,
        "name": "Sirloin Steak",
        "restaurant": "Gardenia Restaurant",
        "category": "seafood",
        "price": 1868,
        "rating": "3.9",
        "image": "Images/foods/sirloin-steak.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "premium"
        ]
    },
    {
        "id": 44,
        "name": "Sizzling Steak",
        "restaurant": "Alhambra Restaurant",
        "category": "seafood",
        "price": 3418,
        "rating": "4.6",
        "image": "Images/foods/sizzling-steak.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "chef's pick"
        ]
    },
    {
        "id": 45,
        "name": "Sliced Steak",
        "restaurant": "Alhambra Restaurant",
        "category": "srilankan",
        "price": 2385,
        "rating": "4.7",
        "image": "Images/foods/sliced-steak.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "popular"
        ]
    },
    {
        "id": 46,
        "name": "Steak Shrimp Vegetables",
        "restaurant": "Alhambra Restaurant",
        "category": "desserts",
        "price": 1520,
        "rating": "3.8",
        "image": "Images/foods/steak-shrimp-vegetables.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "fresh"
        ]
    },
    {
        "id": 47,
        "name": "Steak With Pepper",
        "restaurant": "Alhambra Restaurant",
        "category": "desserts",
        "price": 4011,
        "rating": "3.6",
        "image": "Images/foods/steak-with-pepper.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "chef's pick"
        ]
    },
    {
        "id": 48,
        "name": "Tandoori Chicken Legs",
        "restaurant": "Alhambra Restaurant",
        "category": "srilankan",
        "price": 1436,
        "rating": "4.2",
        "image": "Images/foods/tandoori-chicken-legs.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "fresh"
        ]
    },
    {
        "id": 49,
        "name": "Tandoori Chicken Platter",
        "restaurant": "Alhambra Restaurant",
        "category": "salads",
        "price": 4792,
        "rating": "4.5",
        "image": "Images/foods/tandoori-chicken-platter.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "popular"
        ]
    },
    {
        "id": 50,
        "name": "Tandoori Chicken",
        "restaurant": "Alhambra Restaurant",
        "category": "srilankan",
        "price": 2457,
        "rating": "5.0",
        "image": "Images/foods/tandoori-chicken.jpeg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "chef's pick"
        ]
    },
    {
        "id": 51,
        "name": "Vegetable Salad",
        "restaurant": "Gardenia Restaurant",
        "category": "seafood",
        "price": 1941,
        "rating": "3.8",
        "image": "Images/foods/vegetable-salad.jpg",
        "description": "A delicious signature dish prepared by our master chefs.",
        "tags": [
            "family"
        ]
    }
];// update 1768552228
// update 1769142632
// update 1769675428
// update 1770095759
// update 1771404325
// update 1771831824
// update 1771922701
