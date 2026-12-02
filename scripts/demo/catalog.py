"""
Sample catalogue: 11 categories x 6 listings, each written to match its photo.

Photos are from Pexels (Pexels License: free for commercial use, no
attribution required); `photo` is the file in public/demo/photos and the
source IDs are in scripts/demo/photo-credits.json. Brands are invented, and
left blank where the photo shows a real brand's mark.
"""

# (photo, name, brand, subcategory, condition, price, size, material, colour, description)
CATALOG = {
    "Women": [
        ("women-dress", "Floral wrap midi dress", "Willow Lane", "Dresses", "Like new", 48, "M", "Viscose", "Rose floral", "Flowing wrap dress with a tie waist and ruffled hem. Worn twice."),
        ("women-trench", "Belted trench coat", "Harbour & Row", "Trench Coats", "Very good", 95, "S", "Cotton gabardine", "Stone", "Classic double-breasted trench, cleaned and pressed. Belt included."),
        ("women-skirt", "Pleated midi skirt", "Maison Pell", "Skirts", "Like new", 36, "M", "Satin", "Black", "Swishy knife-pleat midi skirt with an elastic back waist."),
        ("women-cardigan", "Chunky knit cardigan", "Kindred Studio", "Knitwear", "Good", 28, "M", "Wool blend", "Cream", "Soft cable-knit cardigan. Light pilling under the arms."),
        ("women-jeans", "High-rise wide-leg jeans", "Northbound Denim", "Jeans", "Very good", 40, "28", "Cotton denim", "Dark indigo", "Rigid denim, high rise, full-length wide leg. No fading."),
        ("women-blouse", "Satin wrap blouse", "Willow Lane", "Tops", "New with tags", 32, "S", "Satin", "Pearl white", "Relaxed satin blouse, never worn, tags still on."),
    ],
    "Men": [
        ("men-shirt", "Oxford button-down shirt", "Calder & Co.", "Shirts", "Very good", 26, "L", "Cotton oxford", "Pale blue", "Everyday Oxford with a button-down collar. Collar and cuffs are clean."),
        ("men-chinos", "Slim chino trousers", "Calder & Co.", "Trousers", "Like new", 30, "32/32", "Stretch cotton", "Khaki", "Tapered chinos, hemmed once to a 32 leg."),
        ("men-overcoat", "Belted wool overcoat", "Harbour & Row", "Coats", "Very good", 120, "M", "Wool blend", "Black", "Long belted overcoat, fully lined. Dry-cleaned before listing."),
        ("men-jeans", "Straight-leg jeans, two pairs", "Northbound Denim", "Jeans", "Good", 45, "34/32", "Cotton denim", "Light and mid wash", "Two pairs sold together. Some honest fading on the thighs."),
        ("men-denim-jacket", "Denim trucker jacket", "Northbound Denim", "Jackets", "Very good", 52, "M", "Cotton denim", "Mid wash", "Classic trucker with chest pockets. Broken in, no damage."),
        ("men-tee", "Breton stripe tee", "Seabright", "Shirts", "Like new", 18, "L", "Organic cotton", "Red stripe", "Heavyweight striped tee. Washed cold, no shrinkage."),
    ],
    "Children": [
        ("kids-romper", "Ruffle-trim baby romper", "Little Acorn", "Clothing", "Like new", 12, "6-9m", "Organic cotton", "Peach", "Snap-crotch romper with a ruffle collar, washed once."),
        ("kids-raincoat", "Puddle-proof raincoat", "Little Acorn", "Clothing", "Very good", 22, "4-5y", "Recycled nylon", "Sunshine yellow", "Fully waterproof with a snug hood. Boots not included."),
        ("kids-dungarees", "Denim dungarees", "Pip & Bramble", "Clothing", "Good", 16, "3-4y", "Cotton denim", "Dark blue", "Adjustable straps, lots of wear left. Small mark on one knee."),
        ("kids-trainers", "First canvas trainers", "", "Shoes", "Very good", 14, "US 4 toddler", "Canvas", "White", "Lace-up canvas trainers for first walkers. Hardly worn."),
        ("kids-backpack", "Little explorer backpack", "Pip & Bramble", "Accessories", "Like new", 14, "One size", "Polyester", "Sky blue", "Nursery-size backpack with padded straps."),
        ("kids-jumper", "Chunky knit jumper", "Little Acorn", "Clothing", "Very good", 15, "5-6y", "Cotton knit", "Sage green", "Cosy crew-neck jumper, no bobbling."),
    ],
    "Clothing": [
        ("cl-hoodie", "Classic pullover hoodie", "", "Tops", "Very good", 24, "M", "Brushed cotton", "Heather grey", "Midweight hoodie with a kangaroo pocket."),
        ("cl-puffer", "Oversized puffer jacket", "Ridgeway", "Jackets", "Like new", 70, "M", "Recycled fill", "Black", "Warm, cropped puffer. Zip and poppers all work."),
        ("cl-jumpsuit", "Belted utility jumpsuit", "Common Thread", "Jumpsuits", "Very good", 38, "S", "Cotton twill", "Stone", "Tie-waist boiler suit with patch pockets."),
        ("cl-swimshorts", "Swim shorts", "Seabright", "Swimwear", "New with tags", 20, "M", "Quick-dry polyester", "Red", "Quick-dry shorts with a mesh lining, tags on."),
        ("cl-tee", "Bundle of five basic tees", "Common Thread", "Tops", "Like new", 25, "L", "Organic cotton", "Neutrals", "Five everyday tees in black, white and blush, sold together."),
        ("cl-gingham", "Gingham sundress", "Willow Lane", "Dresses", "Very good", 34, "S", "Cotton", "Pink gingham", "Strapless gingham dress with a smocked bodice."),
    ],
    "Shoes": [
        ("sh-chelsea", "Suede Chelsea boots", "Fieldhouse", "Boots", "Very good", 75, "US 9", "Suede", "Tan", "Resoled last winter. Elastic sides still firm."),
        ("sh-trainers", "White leather trainers", "Strider", "Trainers", "Good", 32, "US 10", "Leather", "White", "Cleaned and re-laced. Slight creasing on the toe."),
        ("sh-heels", "Pointed stiletto heels", "Maison Pell", "Heels", "Like new", 44, "US 7", "Patent leather", "Red", "Worn once. 4-inch heel, cushioned insole."),
        ("sh-sandals", "Strappy flat sandals", "Fieldhouse", "Sandals", "Very good", 28, "US 8", "Leather", "Black", "Two-strap sandals with a moulded footbed."),
        ("sh-loafers", "Chunky leather loafers", "Calder & Co.", "Flats", "Very good", 50, "US 8", "Leather", "Black", "Polished lug-sole loafers, ready to wear."),
        ("sh-clogs", "Hand-painted wooden clogs", "Fieldhouse", "Clogs", "Good", 36, "US 8", "Wood", "Gold and red", "Traditional painted clogs. A keepsake as much as a shoe."),
    ],
    "Bags": [
        ("bag-tote", "Canvas tote with leather tab", "Carryall Co.", "Handbags", "Like new", 22, "One size", "Heavy canvas", "Natural", "Roomy tote with an inner zip pocket."),
        ("bag-crossbody", "Leather crossbody bag", "Marlow & Finch", "Handbags", "Very good", 65, "One size", "Leather", "Chocolate", "Adjustable strap, zip top, two inner slots."),
        ("bag-backpack", "Leather backpack", "Ridgeway", "Backpacks", "Very good", 58, "18 L", "Leather", "Navy", "Padded laptop sleeve fits a 14-inch laptop."),
        ("bag-clutch", "Crystal evening clutch", "Marlow & Finch", "Clutch Bags", "Like new", 40, "One size", "Beaded metal", "Gold", "Sparkling clutch with a hidden chain strap."),
        ("bag-duffel", "Weekender duffel bag", "Carryall Co.", "Travel Bags", "Good", 55, "40 L", "Canvas and leather", "Forest green", "Fits carry-on limits. Light scuffs on the base."),
        ("bag-bucket", "Drawstring bucket bag", "Marlow & Finch", "Handbags", "Very good", 42, "One size", "Faux leather", "Blush pink", "Soft bucket bag with adjustable straps."),
    ],
    "Accessories": [
        ("acc-sunglasses", "Round tortoiseshell sunglasses", "Solstice", "Sunglasses", "Like new", 25, "One size", "Acetate", "Tortoise", "UV400 lenses, comes with a soft case."),
        ("acc-scarf", "Oversized plaid scarf", "Harbour & Row", "Scarves", "Very good", 22, "One size", "Wool blend", "Red plaid", "Generous blanket scarf, warm and soft."),
        ("acc-wallet", "Leather passport wallet", "Marlow & Finch", "Wallets", "Very good", 24, "One size", "Leather", "Brown", "Hand-stitched wallet with card slots."),
        ("acc-belt", "Leather belts, set of three", "Calder & Co.", "Belts", "Good", 30, "M", "Leather", "Tan, olive, grey", "Three belts with brushed buckles, sold together."),
        ("acc-cap", "Washed cotton cap", "Common Thread", "Hats", "Like new", 14, "Adjustable", "Cotton", "Olive", "Unstructured cap with an adjustable back strap."),
        ("acc-brooch", "Pearl flower brooch", "Driftstone", "Pins & Brooches", "Very good", 18, "One size", "Gold-tone metal", "Gold", "Delicate flower brooch with a pearl centre."),
    ],
    "Jewellery": [
        ("jw-ring", "Dainty gold ring", "Lumen & Lark", "Rings", "Like new", 45, "US 6", "Gold vermeil", "Gold", "Fine band, no scratches."),
        ("jw-pendant", "Coin pendant necklace", "Lumen & Lark", "Necklaces", "Very good", 32, "18 in", "Gold plated", "Gold", "Fine chain with a textured coin pendant."),
        ("jw-hoops", "Gold hoop earrings", "Lumen & Lark", "Earrings", "Like new", 26, "30 mm", "Gold plated", "Gold", "Lightweight hoops, hinged closure."),
        ("jw-bangle", "Stacking bangles, set of three", "Driftstone", "Bracelets", "Very good", 30, "One size", "Brass", "Gold", "Three slim open bangles."),
        ("jw-pearls", "Freshwater pearl strands", "Driftstone", "Necklaces", "Very good", 55, "16 in", "Freshwater pearl", "Ivory", "Two knotted strands with gold-tone clasps."),
        ("jw-watch", "Minimal leather watch", "Tidewell", "Watches", "Very good", 60, "40 mm", "Steel and leather", "Black strap", "New battery fitted. Keeps perfect time."),
    ],
    "Homeware": [
        ("hm-vase", "Matte ceramic vases, pair", "Hearth & Clay", "Decor", "Like new", 28, "30 cm", "Stoneware", "White", "Two hand-thrown vases, watertight glaze inside."),
        ("hm-lamp", "Linen shade table lamp", "Lanternwood", "Decor", "Very good", 40, "40 cm", "Wood and linen", "Natural", "Rewired and tested. Bulb included."),
        ("hm-mugs", "Pair of stoneware mugs", "Hearth & Clay", "Crockery", "New", 18, "350 ml", "Stoneware", "White and charcoal", "Dishwasher-safe mugs, never used."),
        ("hm-cushion", "Textured cushions, set of three", "Lanternwood", "Bedding", "Like new", 30, "45 x 45 cm", "Cotton", "Stone and brown", "Feather-filled cushions with zip covers."),
        ("hm-teapot", "Floral china teapot", "Hearth & Clay", "Kitchenware", "Very good", 26, "1 L", "Porcelain", "White floral", "Pours cleanly, no chips."),
        ("hm-planter", "Terracotta pot with plant", "Lanternwood", "Decor", "Good", 20, "15 cm", "Terracotta", "Clay", "Pot with drainage hole; plant included for local pickup only."),
    ],
    "Books": [
        ("bk-pride", "Cloth-bound classic novel", "Fernleaf Classics", "Fiction", "Very good", 12, "Hardback", "Cloth binding", "Green", "Gilt-titled cloth hardback with a ribbon marker."),
        ("bk-moby", "Leather-bound antique books, set of five", "Mixed", "Fiction", "Good", 45, "Hardback", "Leather binding", "Brown", "Five antique leather-bound volumes. Spines rubbed, pages sound."),
        ("bk-garden", "Children's picture book bundle", "Mixed", "Fiction", "Like new", 18, "Bundle of 8", "Paper", "Mixed", "Eight picture books for ages 3 to 7, sold together."),
        ("bk-treasure", "Paperback fiction bundle, 12 books", "Mixed", "Fiction", "Good", 20, "Bundle", "Paper", "Mixed", "Twelve well-loved paperbacks, sold together."),
        ("bk-eyre", "Vintage cloth hardbacks, set of four", "Mixed", "Fiction", "Very good", 24, "Hardback", "Cloth binding", "Teal and green", "Four vintage hardbacks in matching cloth."),
        ("bk-cookbooks", "Home baking cookbook", "Mixed", "Non-Fiction", "Good", 10, "Paperback", "Paper", "Mixed", "Well-used baking book with a few happy splashes."),
    ],
    "Electronics": [
        ("el-headphones", "Wireless over-ear headphones", "Halcyon Audio", "Headphone", "Very good", 70, "One size", "Aluminium and leather", "Bronze", "Noise-cancelling, 30-hour battery, case included."),
        ("el-phone", "Unlocked smartphone, 128 GB", "", "Phones", "Very good", 180, "6.1 in", "Glass and aluminium", "White", "Factory reset, battery health 89%."),
        ("el-laptop", "13-inch laptop", "", "Laptops", "Good", 340, "13 in", "Aluminium", "Silver", "8 GB RAM, 256 GB SSD. Light marks on the lid."),
        ("el-tablet", "10-inch tablet with keyboard case", "Arc Computing", "Tablets", "Like new", 150, "10.2 in", "Aluminium", "Blue", "Keyboard case included. Screen protector since day one."),
        ("el-monitor", "27-inch QHD monitor", "", "Monitor", "Very good", 130, "27 in", "Plastic and aluminium", "Black", "No dead pixels. Height-adjustable stand."),
        ("el-desklamp", "Black task desk lamp", "Lanternwood", "Light", "Like new", 22, "One size", "Steel", "Black", "Adjustable arm and shade. LED bulb included."),
    ],
}
