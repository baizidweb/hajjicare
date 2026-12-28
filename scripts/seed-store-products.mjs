import mongoose from "mongoose";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Brand from "../models/Brand.js";
import InventoryTransaction from "../models/InventoryTransaction.js";

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is required. Load your .env.local before running this script.");
}

const categories = [
  ["Men", "men", "Ihram clothing, modest menswear and Hajj essentials."],
  ["Women", "women", "Modest clothing and practical essentials for Muslim women."],
  ["Kids", "kids", "Comfortable Hajj, Umrah and everyday Islamic essentials for children."],
  ["Ihram Package", "ihram-package", "Curated Hajj and Umrah essentials in convenient bundles."],
  ["Travel Accessories", "travel-accessories", "Useful travel gear for Hajj, Umrah and everyday journeys."],
  ["Sunnah Essentials", "sunnah-essentials", "Everyday Sunnah, prayer and dhikr essentials."],
  ["Attar", "attar", "Alcohol-free fragrance oils and traditional oriental scents."],
  ["Prayer Mat", "prayer-mat", "Comfortable prayer mats for home and travel."],
  ["Medina Dates", "medina-dates", "Premium dates and wholesome gifts from the blessed region."],
];


const subcategories = [
  ["Ihram Clothing", "men", "men-ihram-clothing", "Ihram cloth sets and pilgrimage clothing."],
  ["Ihram Belts & Pouches", "men", "men-ihram-belts-pouches", "Belts and pouches designed for men during Ihram."],
  ["Jubbah & Modest Wear", "men", "men-jubbah-modest-wear", "Jubbah and modest everyday clothing for men."],
  ["Footwear", "men", "men-footwear", "Comfortable footwear for walking and pilgrimage."],

  ["Abaya & Prayer Wear", "women", "women-abaya-prayer-wear", "Modest abayas and prayer outfits for women."],
  ["Khimar & Hijab", "women", "women-khimar-hijab", "Khimars and hijabs for modest everyday coverage."],
  ["Niqab & Face Cover", "women", "women-niqab-face-cover", "Niqab and face-covering essentials."],
  ["Socks & Accessories", "women", "women-socks-accessories", "Modest socks and useful clothing accessories."],

  ["Kids Ihram", "kids", "kids-ihram", "Comfortable Ihram clothing for young pilgrims."],
  ["Kids Prayer Essentials", "kids", "kids-prayer-essentials", "Prayer mats and salah essentials sized for children."],
  ["Kids Safety & Travel", "kids", "kids-safety-travel", "Helpful safety and travel accessories for children."],
  ["Islamic Gifts & Learning", "kids", "kids-islamic-gifts-learning", "Islamic learning activities and gifts for children."],

  ["Men Umrah Packages", "ihram-package", "men-umrah-packages", "Complete Umrah bundles prepared for men."],
  ["Women Umrah Packages", "ihram-package", "women-umrah-packages", "Curated Umrah essentials for women."],
  ["Family Hajj Packages", "ihram-package", "family-hajj-packages", "Hajj essentials selected for families."],
  ["Kids Umrah Packages", "ihram-package", "kids-umrah-packages", "Compact pilgrimage bundles for children."],
  ["Travel Care Kits", "ihram-package", "travel-care-kits", "Fragrance-free and practical personal-care kits for travel."],

  ["Bags & Organizers", "travel-accessories", "travel-bags-organizers", "Backpacks, shoe bags and travel pouches."],
  ["Travel Comfort", "travel-accessories", "travel-comfort", "Comfort accessories for long journeys."],
  ["Travel Gadgets", "travel-accessories", "travel-gadgets", "Useful electronic and luggage gadgets for travel."],
  ["Travel Bottles & Essentials", "travel-accessories", "travel-bottles-essentials", "Reusable bottles and practical travel essentials."],

  ["Tasbih & Dhikr", "sunnah-essentials", "tasbih-dhikr", "Traditional and digital tools for daily dhikr."],
  ["Miswak & Oral Care", "sunnah-essentials", "miswak-oral-care", "Traditional miswak and everyday oral-care essentials."],
  ["Dua Books", "sunnah-essentials", "dua-books", "Pocket dua and pilgrimage reference books."],
  ["Ihram Personal Care", "sunnah-essentials", "ihram-personal-care", "Fragrance-free personal care for Ihram."],
  ["Purification Essentials", "sunnah-essentials", "purification-essentials", "Portable purification and tayammum essentials."],

  ["Musk Attar", "attar", "musk-attar", "Clean and soft musk fragrance oils."],
  ["Oud Attar", "attar", "oud-attar", "Deep woody oud-inspired fragrance oils."],
  ["Amber & Woody Attar", "attar", "amber-woody-attar", "Warm amber and woody fragrance profiles."],
  ["Oriental Attar", "attar", "oriental-attar", "Traditional oriental and mukhallat fragrance oils."],

  ["Travel Prayer Mats", "prayer-mat", "travel-prayer-mats", "Compact foldable prayer mats for travel."],
  ["Daily Prayer Mats", "prayer-mat", "daily-prayer-mats", "Comfortable mats for everyday salah."],
  ["Premium Prayer Mats", "prayer-mat", "premium-prayer-mats", "Premium-finish prayer mats for home and gifting."],
  ["Kids Prayer Mats", "prayer-mat", "kids-prayer-mats", "Prayer mats sized for children."],

  ["Ajwa Dates", "medina-dates", "ajwa-dates", "Premium Ajwa dates in practical pack sizes."],
  ["Safawi Dates", "medina-dates", "safawi-dates", "Soft and rich Safawi dates."],
  ["Medjool Dates", "medina-dates", "medjool-dates", "Large and naturally sweet Medjool dates."],
  ["Date Gift Packs", "medina-dates", "date-gift-packs", "Curated date packs for gifting and family sharing."],
];

const brands = [
  ["Al Safa", "al-safa", "Ihram garments and pilgrimage essentials."],
  ["Rihala", "rihala", "Travel-ready Hajj and Umrah essentials."],
  ["Zamzam", "zamzam", "Pilgrimage accessories and everyday essentials."],
  ["Madina", "madina", "Prayer, dates and Islamic lifestyle products."],
  ["Al Haramain", "al-haramain", "Oriental perfumery and traditional fragrances."],
  ["Swiss Arabian", "swiss-arabian", "Arabian-inspired fragrance and attar."],
  ["Ajmal", "ajmal", "Fine fragrance and oriental perfumery."],
  ["iQIBLA", "iqibla", "Digital prayer and dhikr accessories."],
  ["Sunnah Living", "sunnah-living", "Thoughtful Sunnah lifestyle essentials."],
  ["Barakah", "barakah", "Everyday Islamic gifts and essentials."],
];

const productRows = [
  ["Premium Cotton Ihram Set for Men", "men", "al-safa", 1850, 2200, 42, "Breathable cotton Ihram set designed for comfort during Tawaf and travel.", ["cotton", "ihram", "men"], [["Material", "100% cotton"], ["Pieces", "2"], ["Color", "White"]], true, true],
  ["Royal Towel Ihram – Premium", "men", "al-safa", 1650, 1950, 28, "Soft absorbent towel Ihram with a comfortable feel for long pilgrimage days.", ["towel-ihram", "premium"], [["Material", "Cotton blend"], ["Pieces", "2"], ["Color", "White"]], true, false],
  ["Lightweight Fabric Ihram", "men", "rihala", 950, 1200, 55, "Lightweight two-piece Ihram fabric that folds easily into a travel bag.", ["fabric-ihram", "travel"], [["Material", "Woven fabric"], ["Pieces", "2"], ["Color", "White"]], false, true],
  ["Secure PU Leather Ihram Belt", "men", "zamzam", 650, 800, 36, "Adjustable Ihram belt with secure storage for cash, cards and small essentials.", ["ihram-belt", "travel"], [["Material", "PU leather"], ["Closure", "Buckle"], ["Fit", "Adjustable"]], true, false],
  ["Men's White Jubbah – Everyday", "men", "barakah", 1450, 1750, 18, "A clean-cut white jubbah made for prayer, gatherings and everyday modest wear.", ["jubbah", "menswear"], [["Material", "Poly-cotton"], ["Color", "White"], ["Fit", "Regular"]], false, false],
  ["Men's Ihram Waist Pouch", "men", "rihala", 480, 600, 31, "Compact waist pouch to keep passport, cash and cards close while in Ihram.", ["waist-pouch", "ihram"], [["Material", "Polyester"], ["Compartments", "2"], ["Strap", "Adjustable"]], false, false],
  ["Anti-Slip Tawaf Sandals", "men", "al-safa", 790, 950, 24, "Comfortable lightweight sandals with a grippy sole for walking around the Haram.", ["sandals", "tawaf"], [["Sole", "Anti-slip EVA"], ["Color", "White"], ["Use", "Indoor and outdoor"]], false, true],

  ["Women's White Umrah Khimar", "women", "sunnah-living", 1350, 1600, 22, "Lightweight full-coverage khimar designed for modest and comfortable Umrah wear.", ["khimar", "umrah", "women"], [["Material", "Soft nida"], ["Color", "White"], ["Coverage", "Full"]], true, true],
  ["Women's Two-Piece Prayer Abaya", "women", "barakah", 1850, 2200, 17, "Modest two-piece prayer outfit with a relaxed fit and easy-care fabric.", ["abaya", "prayer-wear"], [["Pieces", "2"], ["Material", "Polyester blend"], ["Fit", "Relaxed"]], false, true],
  ["Women's Hajj Khimar with Niqab", "women", "sunnah-living", 1150, 1400, 19, "Practical khimar and niqab set for modest coverage during pilgrimage.", ["khimar", "niqab", "hajj"], [["Pieces", "2"], ["Color", "Black"], ["Fit", "Free size"]], true, false],
  ["Women's Porda Leg Socks – Pair", "women", "barakah", 180, 250, 65, "Stretch-fit coverage socks designed to pair comfortably with modest outfits.", ["socks", "modest-wear"], [["Material", "Stretch knit"], ["Quantity", "1 pair"], ["Color", "Black"]], false, false],
  ["Women's Lightweight Prayer Hijab", "women", "madina", 550, 700, 38, "Soft pull-on prayer hijab for quick coverage at home or while travelling.", ["hijab", "prayer"], [["Material", "Jersey"], ["Style", "Pull-on"], ["Color", "Neutral"]], false, true],
  ["Women's Travel Prayer Dress", "women", "rihala", 1250, 1500, 14, "Compact prayer dress that folds neatly into its own travel pouch.", ["prayer-dress", "travel"], [["Material", "Polyester"], ["Includes", "Carry pouch"], ["Fit", "Free size"]], false, false],

  ["Kids Soft Cotton Ihram Set", "kids", "al-safa", 850, 1050, 26, "Soft two-piece cotton Ihram set made for young pilgrims.", ["kids-ihram", "cotton"], [["Material", "Cotton"], ["Pieces", "2"], ["Age", "2–8 years"]], true, true],
  ["Kids Velcro Ihram Set", "kids", "rihala", 1150, 1400, 16, "Easy-to-wear kids Ihram with simple hook-and-loop fastening.", ["kids-ihram", "velcro"], [["Material", "Soft fabric"], ["Fastening", "Velcro"], ["Age", "3–10 years"]], false, true],
  ["Kids Mini Prayer Mat", "kids", "madina", 390, 500, 34, "A lightweight colourful prayer mat sized for young children.", ["kids", "prayer-mat"], [["Material", "Polyester"], ["Size", "Kids"], ["Care", "Easy clean"]], false, false],
  ["Kids Anti-Lost Safety Wrist Link", "kids", "zamzam", 450, 600, 21, "Adjustable wrist link to help guardians keep children close in crowded areas.", ["kids", "safety", "travel"], [["Strap", "Adjustable"], ["Use", "Travel"], ["Quantity", "1 set"]], true, false],
  ["Kids Hajj Activity Gift Set", "kids", "barakah", 790, 950, 12, "A child-friendly activity set to introduce the Hajj journey and its key rituals.", ["kids", "gift", "hajj"], [["Includes", "Activity cards and booklet"], ["Age", "5+ years"], ["Use", "Learning"]], false, false],

  ["Men's Umrah Essential Package – 10 Items", "ihram-package", "rihala", 3950, 4500, 15, "A practical starter bundle with Ihram, belt, pouch, shoe bag and selected travel essentials.", ["umrah-package", "mens-package"], [["Items", "10"], ["For", "Men"], ["Use", "Umrah"]], true, true],
  ["Premium Men's Umrah Package – 15 Items", "ihram-package", "al-safa", 5650, 6200, 9, "A carefully selected Umrah bundle with two Ihram options, belt, bags, prayer items and toiletries.", ["umrah-package", "premium"], [["Items", "15"], ["For", "Men"], ["Use", "Umrah"]], true, false],
  ["Women's Umrah Essentials Package", "ihram-package", "sunnah-living", 3250, 3700, 11, "A convenient women's Umrah bundle with modest wear and useful travel accessories.", ["umrah-package", "women"], [["Items", "8"], ["For", "Women"], ["Use", "Umrah"]], false, true],
  ["Family Hajj Starter Package", "ihram-package", "barakah", 7450, 8200, 7, "A family-focused selection of pilgrimage basics for adults and children.", ["hajj-package", "family"], [["Items", "18"], ["For", "Family"], ["Use", "Hajj"]], true, false],
  ["Kids Umrah Mini Package", "ihram-package", "zamzam", 1450, 1750, 13, "A compact pilgrimage kit with kids Ihram, mini prayer mat and useful accessories.", ["kids-package", "umrah"], [["Items", "5"], ["For", "Kids"], ["Use", "Umrah"]], false, false],
  ["Ihram & Travel Toiletry Kit", "ihram-package", "rihala", 990, 1200, 20, "A travel-ready kit with fragrance-free personal care and compact storage essentials.", ["toiletry-kit", "ihram"], [["Items", "6"], ["Fragrance", "Fragrance-free"], ["Use", "Travel"]], false, false],

  ["Hajj Travel Backpack 25L", "travel-accessories", "rihala", 1850, 2200, 18, "A practical backpack with organised compartments for pilgrimage and daily travel.", ["backpack", "travel"], [["Capacity", "25 L"], ["Compartments", "4"], ["Material", "Polyester"]], true, true],
  ["Compact Ihram Shoe Bag", "travel-accessories", "zamzam", 180, 250, 48, "A lightweight shoe bag to separate footwear from clean clothes in luggage.", ["shoe-bag", "travel"], [["Material", "Polyester"], ["Closure", "Drawstring"], ["Size", "Compact"]], false, false],
  ["Waterproof Hajj Waist Pouch", "travel-accessories", "rihala", 550, 700, 27, "Water-resistant crossbody pouch for keeping travel documents and valuables organised.", ["waist-bag", "waterproof"], [["Material", "Water-resistant fabric"], ["Compartments", "3"], ["Strap", "Adjustable"]], true, false],
  ["Universal Travel Adapter USB", "travel-accessories", "zamzam", 890, 1100, 14, "Multi-region travel adapter with USB charging ports for compatible devices.", ["adapter", "travel-tech"], [["Plug", "Universal"], ["Ports", "USB"], ["Use", "Travel"]], false, true],
  ["Foldable Travel Water Bottle", "travel-accessories", "rihala", 420, 550, 33, "Reusable collapsible bottle that saves luggage space between journeys.", ["water-bottle", "foldable"], [["Capacity", "500 ml"], ["Material", "Food-grade silicone"], ["Feature", "Foldable"]], false, false],
  ["Rechargeable Digital Luggage Scale", "travel-accessories", "zamzam", 780, 950, 10, "Compact digital scale for checking luggage weight before airport check-in.", ["luggage-scale", "travel"], [["Display", "Digital"], ["Capacity", "50 kg"], ["Power", "Battery"]], true, false],
  ["Travel Neck Pillow with Eye Mask", "travel-accessories", "barakah", 590, 750, 23, "Soft neck support and eye mask set for more comfortable long-distance travel.", ["neck-pillow", "travel"], [["Includes", "Pillow and eye mask"], ["Cover", "Soft fabric"], ["Use", "Travel"]], false, false],

  ["Premium Olive Wood Miswak", "sunnah-essentials", "sunnah-living", 120, 160, 70, "Traditional olive wood miswak packed for convenient everyday oral care.", ["miswak", "sunnah"], [["Material", "Olive wood"], ["Quantity", "1 stick"], ["Use", "Daily"]], true, true],
  ["Digital Tasbih Finger Counter", "sunnah-essentials", "iqibla", 180, 250, 45, "Easy-to-use digital finger counter for keeping track of daily dhikr.", ["tasbih", "digital", "dhikr"], [["Display", "Digital"], ["Reset", "One-touch"], ["Use", "Dhikr"]], true, false],
  ["99 Beads Wooden Tasbih", "sunnah-essentials", "madina", 350, 450, 29, "Classic 99-bead wooden tasbih with a smooth finish and comfortable handling.", ["tasbih", "wooden"], [["Beads", "99"], ["Material", "Wood"], ["Style", "Traditional"]], false, true],
  ["Pocket Hajj & Umrah Dua Book", "sunnah-essentials", "barakah", 220, 280, 32, "A compact reference booklet of selected duas for Hajj and Umrah journeys.", ["dua-book", "hajj", "umrah"], [["Format", "Pocket size"], ["Language", "Arabic and Bengali"], ["Pages", "Compact"]], false, false],
  ["Fragrance-Free Personal Care Set", "sunnah-essentials", "zamzam", 490, 620, 16, "A travel-friendly fragrance-free care set suitable for Ihram routines.", ["fragrance-free", "ihram", "care"], [["Items", "4"], ["Fragrance", "Unscented"], ["Use", "Travel"]], false, true],
  ["Portable Tayammum Stone Set", "sunnah-essentials", "madina", 160, 220, 40, "Compact tayammum stone set stored in a small protective pouch.", ["tayammum", "prayer"], [["Includes", "Stone and pouch"], ["Use", "Travel"], ["Storage", "Pouch"]], false, false],

  ["Al Haramain White Musk Attar 6ml", "attar", "al-haramain", 450, 550, 25, "A soft clean musk fragrance oil in a compact roll-on bottle.", ["attar", "musk", "roll-on"], [["Volume", "6 ml"], ["Type", "Fragrance oil"], ["Profile", "White musk"]], true, true],
  ["Swiss Arabian Oud Touch Attar 6ml", "attar", "swiss-arabian", 590, 720, 17, "A warm oud-inspired fragrance oil with a rich oriental character.", ["attar", "oud"], [["Volume", "6 ml"], ["Type", "Fragrance oil"], ["Profile", "Oud"]], true, false],
  ["Ajmal Amber Wood Attar 6ml", "attar", "ajmal", 650, 780, 13, "An amber-led fragrance oil with warm woody notes for special occasions.", ["attar", "amber", "woody"], [["Volume", "6 ml"], ["Type", "Fragrance oil"], ["Profile", "Amber and wood"]], false, true],
  ["Mukhallat Madina Attar 12ml", "attar", "madina", 390, 480, 30, "A traditional oriental-inspired fragrance oil in a convenient 12 ml bottle.", ["attar", "mukhallat"], [["Volume", "12 ml"], ["Type", "Fragrance oil"], ["Profile", "Oriental"]], false, false],
  ["Premium Black Oud Attar 3ml", "attar", "al-haramain", 320, 400, 21, "A concentrated oud-style fragrance oil for those who prefer deep woody scents.", ["attar", "black-oud"], [["Volume", "3 ml"], ["Type", "Concentrated oil"], ["Profile", "Deep woody"]], false, false],

  ["Pocket Travel Prayer Mat", "prayer-mat", "rihala", 390, 490, 38, "A lightweight foldable prayer mat that fits easily into a backpack or handbag.", ["prayer-mat", "travel"], [["Material", "Polyester"], ["Feature", "Foldable"], ["Use", "Travel"]], true, true],
  ["Soft Padded Daily Prayer Mat", "prayer-mat", "madina", 950, 1150, 20, "A comfortable padded prayer mat for daily salah at home.", ["prayer-mat", "padded"], [["Padding", "Soft foam"], ["Use", "Home"], ["Care", "Spot clean"]], false, true],
  ["Premium Velvet Prayer Mat", "prayer-mat", "barakah", 1450, 1750, 12, "A plush velvet prayer mat with a refined traditional pattern.", ["prayer-mat", "velvet"], [["Material", "Velvet"], ["Use", "Home"], ["Finish", "Patterned"]], true, false],
  ["Lightweight Kids Prayer Mat", "prayer-mat", "sunnah-living", 420, 520, 26, "A child-sized prayer mat with a soft surface for learning and daily salah.", ["prayer-mat", "kids"], [["Material", "Polyester"], ["Size", "Kids"], ["Care", "Easy clean"]], false, false],

  ["Premium Ajwa Dates – 500g", "medina-dates", "madina", 1250, 1450, 24, "Premium Ajwa dates packed carefully for gifting and everyday enjoyment.", ["ajwa", "dates", "medina"], [["Weight", "500 g"], ["Type", "Ajwa"], ["Origin", "Saudi Arabia"]], true, true],
  ["Premium Ajwa Dates – 1kg", "medina-dates", "madina", 2350, 2700, 15, "A larger pack of premium Ajwa dates, suitable for family sharing and gifting.", ["ajwa", "dates", "family-pack"], [["Weight", "1 kg"], ["Type", "Ajwa"], ["Origin", "Saudi Arabia"]], true, false],
  ["Safawi Dates – 500g", "medina-dates", "barakah", 650, 780, 30, "Soft Safawi dates with a rich flavour, packed in a resealable food-safe pouch.", ["safawi", "dates"], [["Weight", "500 g"], ["Type", "Safawi"], ["Origin", "Saudi Arabia"]], false, true],
  ["Medjool Dates – 500g", "medina-dates", "madina", 950, 1150, 18, "Large soft Medjool dates selected for their naturally rich taste and texture.", ["medjool", "dates"], [["Weight", "500 g"], ["Type", "Medjool"], ["Origin", "Selected import"]], false, false],
];

function getSubcategorySlug(categorySlug, name) {
  const value = name.toLowerCase();

  const rules = {
    men: [
      [/belt|pouch/, "men-ihram-belts-pouches"],
      [/jubbah/, "men-jubbah-modest-wear"],
      [/sandal|footwear/, "men-footwear"],
      [/.*/, "men-ihram-clothing"],
    ],
    women: [
      [/sock/, "women-socks-accessories"],
      [/khimar|hijab/, "women-khimar-hijab"],
      [/niqab/, "women-niqab-face-cover"],
      [/.*/, "women-abaya-prayer-wear"],
    ],
    kids: [
      [/ihram/, "kids-ihram"],
      [/prayer mat/, "kids-prayer-essentials"],
      [/wrist|safety/, "kids-safety-travel"],
      [/.*/, "kids-islamic-gifts-learning"],
    ],
    "ihram-package": [
      [/women/, "women-umrah-packages"],
      [/family/, "family-hajj-packages"],
      [/kids/, "kids-umrah-packages"],
      [/toiletry|care kit/, "travel-care-kits"],
      [/.*/, "men-umrah-packages"],
    ],
    "travel-accessories": [
      [/backpack|shoe bag|pouch/, "travel-bags-organizers"],
      [/adapter|scale/, "travel-gadgets"],
      [/neck pillow/, "travel-comfort"],
      [/.*/, "travel-bottles-essentials"],
    ],
    "sunnah-essentials": [
      [/miswak/, "miswak-oral-care"],
      [/tasbih|counter/, "tasbih-dhikr"],
      [/dua/, "dua-books"],
      [/personal care/, "ihram-personal-care"],
      [/.*/, "purification-essentials"],
    ],
    attar: [
      [/musk/, "musk-attar"],
      [/oud/, "oud-attar"],
      [/amber/, "amber-woody-attar"],
      [/.*/, "oriental-attar"],
    ],
    "prayer-mat": [
      [/kids/, "kids-prayer-mats"],
      [/travel|pocket/, "travel-prayer-mats"],
      [/velvet|premium/, "premium-prayer-mats"],
      [/.*/, "daily-prayer-mats"],
    ],
    "medina-dates": [
      [/ajwa/, "ajwa-dates"],
      [/safawi/, "safawi-dates"],
      [/medjool/, "medjool-dates"],
      [/.*/, "date-gift-packs"],
    ],
  };

  const match = rules[categorySlug]?.find(([pattern]) => pattern.test(value));
  return match?.[1];
}

function imageSet(name, slug) {
  const label = encodeURIComponent(name);
  return ["Front", "Detail", "Packaging"].map((view) => ({
    url: `https://placehold.co/900x900/FFFFFF/202820.webp?text=${label}%0A${view}`,
    alt: `${name} – ${view.toLowerCase()} view on white background`,
  }));
}

async function seed() {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });

  const categoryMap = new Map();
  for (const [name, slug, description] of categories) {
    const category = await Category.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          name,
          slug,
          description,
          isActive: true,
          sortOrder: categories.findIndex((item) => item[1] === slug) + 1,
          parent: null,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    categoryMap.set(slug, category._id);
  }

  const subcategoryMap = new Map();
  for (const [name, parentSlug, slug, description] of subcategories) {
    const parentId = categoryMap.get(parentSlug);
    const category = await Category.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          name,
          slug,
          description,
          isActive: true,
          sortOrder: subcategories.findIndex((item) => item[2] === slug) + 1,
          parent: parentId,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    subcategoryMap.set(slug, category._id);
  }

  const brandMap = new Map();
  for (const [name, slug, description] of brands) {
    const brand = await Brand.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          name,
          slug,
          description,
          isActive: true,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    brandMap.set(slug, brand._id);
  }

  let inserted = 0;
  let skipped = 0;

  for (const [index, row] of productRows.entries()) {
    const [name, categorySlug, brandSlug, price, compareAtPrice, stock, description, tags, specifications, isFeatured, isBestSeller] = row;
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const existing = await Product.findOne({ slug }).select("_id sku").lean();
    const subcategorySlug = getSubcategorySlug(categorySlug, name);
    const subcategoryId = subcategoryMap.get(subcategorySlug);

    if (!subcategoryId) throw new Error("Missing subcategory mapping for " + name);

    if (existing) {
      if (existing.sku?.startsWith("HC-SEED-")) {
        await Product.updateOne({ _id: existing._id }, { $set: { category: subcategoryId } });
      }
      skipped += 1;
      continue;
    }

    const product = await Product.create({
      name,
      slug,
      sku: `HC-SEED-${String(index + 1).padStart(3, "0")}`,
      description,
      price,
      compareAtPrice,
      stock,
      reservedStock: 0,
      lowStockThreshold: 5,
      category: subcategoryId,
      brand: brandMap.get(brandSlug),
      images: imageSet(name, slug),
      tags,
      specifications: specifications.map(([specName, value]) => ({ name: specName, value })),
      seoTitle: `${name} | HajjiCare`.slice(0, 70),
      seoDescription: description.slice(0, 160),
      isFeatured,
      isBestSeller,
      isNewArrival: index % 4 === 0,
      status: "active",
      publishedAt: new Date(),
      statusChangedAt: new Date(),
    });

    if (stock > 0) {
      await InventoryTransaction.create({
        product: product._id,
        type: "restock",
        quantity: stock,
        stockBefore: 0,
        stockAfter: stock,
        reservedBefore: 0,
        reservedAfter: 0,
        referenceType: "manual",
        note: "Seed opening stock for local development and QA.",
      });
    }

    inserted += 1;
  }

  console.log("HajjiCare seed completed.");
  console.log(`Main categories ready: ${categories.length}`);
  console.log(`Subcategories ready: ${subcategories.length}`);
  console.log(`Brands ready: ${brands.length}`);
  console.log(`Products inserted: ${inserted}`);
  console.log(`Products already present (skipped): ${skipped}`);
  console.log("Each seeded product has 3 white-background placeholder image URLs.");
  console.log("Product variants are not created because the current Product model has no variant schema.");
}

try {
  await seed();
} catch (error) {
  console.error("HajjiCare seed failed:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
