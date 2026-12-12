const express = require('express');
const router = express.Router();

const orderingLinks = [
  { name: 'UberEats', url: 'https://www.ubereats.com' },
  { name: 'DoorDash', url: 'https://www.doordash.com' },
  { name: 'GrubHub', url: 'https://www.grubhub.com' }
];

const signatureDonuts = [
  { name: 'Classic Glazed', price: '$2.50', desc: 'Our legendary original - light, fluffy, and perfectly glazed' },
  { name: 'Maple Bacon Bar', price: '$3.75', desc: 'Rich maple glaze topped with crispy applewood bacon' },
  { name: 'Boston Cream', price: '$3.50', desc: 'Bavarian cream filling, dark chocolate ganache topping' },
  { name: 'Blueberry Cake', price: '$3.25', desc: 'Dense cake donut bursting with fresh blueberries' },
  { name: 'Cinnamon Sugar Twist', price: '$2.75', desc: 'Hand-twisted and tossed in cinnamon sugar' },
  { name: 'Strawberry Frosted', price: '$3.00', desc: 'Vanilla donut with strawberry glaze and rainbow sprinkles' },
  { name: 'Chocolate Old Fashioned', price: '$3.25', desc: 'Sour cream donut with rich chocolate glaze' },
  { name: 'Lemon Poppy Seed', price: '$3.50', desc: 'Bright lemon glaze with poppy seed crunch' },
  { name: 'Dulce de Leche', price: '$3.75', desc: 'Caramel cream filled, drizzled with dulce de leche' },
  { name: 'PB & J', price: '$3.75', desc: 'Peanut butter glaze with raspberry jam filling' }
];

const coffeeItems = [
  { name: 'Drip Coffee', desc: 'House blend or single origin', sm: '$2.25', md: '$2.75', lg: '$3.25' },
  { name: 'Cold Brew', desc: 'Slow-steeped 18 hours, smooth and bold', sm: '$3.50', md: '$4.00', lg: '$4.50' },
  { name: 'Espresso', desc: 'Double shot pulled to order', sm: '$3.00', md: '—', lg: '—' },
  { name: 'Americano', desc: 'Espresso and hot water, classic and clean', sm: '$3.25', md: '$3.75', lg: '$4.25' },
  { name: 'Latte', desc: 'Espresso with steamed milk, choice of milk', sm: '$4.25', md: '$4.75', lg: '$5.25' },
  { name: 'Cappuccino', desc: 'Equal parts espresso, steamed milk, foam', sm: '$4.25', md: '$4.75', lg: '$5.25' },
  { name: 'Mocha', desc: 'Espresso, chocolate, steamed milk, whipped cream', sm: '$4.75', md: '$5.25', lg: '$5.75' },
  { name: 'Vanilla Chai Latte', desc: 'Spiced chai with vanilla and steamed milk', sm: '$4.50', md: '$5.00', lg: '$5.50' }
];

const drinkAddOns = [
  'Extra shot +$0.75',
  'Flavored syrup +$0.50',
  'Oat / Almond / Soy milk +$0.60',
  'Whipped cream +$0.50',
  'Cold foam +$0.75'
];

const otherDrinks = [
  { name: 'Fresh Squeezed OJ', price: '$3.50' },
  { name: 'Hot Chocolate', price: '$3.75' },
  { name: 'Iced Tea (Sweet / Unsweet)', price: '$2.50' },
  { name: 'Lemonade', price: '$2.75' },
  { name: 'Milk (Whole, Chocolate, Strawberry)', price: '$2.00' },
  { name: 'Apple Cider (Seasonal)', price: '$3.50' }
];

const breakfastBites = [
  { name: 'Egg & Cheese Croissant', price: '$5.50' },
  { name: 'Bacon Breakfast Sandwich', price: '$6.25' },
  { name: 'Avocado Toast', price: '$5.75' },
  { name: 'Yogurt Parfait', price: '$4.50' }
];

router.get('/', (req, res) => {
  res.render('index', {
    title: 'Downtown Donuts | Home',
    activePage: 'home',
    orderingLinks,
    featuredDonuts: signatureDonuts.slice(0, 4)
  });
});

router.get('/menu', (req, res) => {
  res.render('menu', {
    title: 'Downtown Donuts | Menu',
    activePage: 'menu',
    orderingLinks,
    signatureDonuts,
    coffeeItems,
    drinkAddOns,
    otherDrinks,
    breakfastBites
  });
});

router.get('/about', (req, res) => {
  res.render('about', {
    title: 'Downtown Donuts | About Us',
    activePage: 'about',
    orderingLinks
  });
});

module.exports = router;