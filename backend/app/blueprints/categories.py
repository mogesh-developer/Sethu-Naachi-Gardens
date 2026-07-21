from flask import Blueprint, jsonify
from database import get_supabase

categories_bp = Blueprint("categories", __name__)

MOCK_PRODUCTS = {
    "flowers": [
        {"id": 1, "name": "Morning Glory", "price": 75, "image_url": "https://images.unsplash.com/photo-1558293842-c0fd3db86157?q=80&w=1958&auto=format&fit=crop", "category": "Flowering Plants"},
        {"id": 2, "name": "Glorybower", "price": 89, "image_url": "https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=2070&auto=format&fit=crop", "category": "Flowering Plants"},
        {"id": 3, "name": "Moonflower", "price": 69, "image_url": "https://images.unsplash.com/photo-1533038590840-1cde6e668a91?q=80&w=1974&auto=format&fit=crop", "category": "Flowering Plants"},
        {"id": 4, "name": "Wishbone Flower", "price": 59, "image_url": "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?q=80&w=2090&auto=format&fit=crop", "category": "Flowering Plants"}
    ],
    "herbal": [
        {"id": 5, "name": "Crape Jasmine", "price": 49, "image_url": "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?q=80&w=2070&auto=format&fit=crop", "category": "Herbal & Medicinal"},
        {"id": 6, "name": "Tulsi (Holy Basil)", "price": 55, "image_url": "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?q=80&w=2070&auto=format&fit=crop", "category": "Herbal & Medicinal"}
    ],
    "indoor_plants": [
        {"id": 7, "name": "Snake Plant", "price": 299, "image_url": "https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?q=80&w=1964&auto=format&fit=crop", "category": "Indoor Plants"},
        {"id": 8, "name": "Aloe Vera", "price": 150, "image_url": "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?q=80&w=1964&auto=format&fit=crop", "category": "Indoor Plants"}
    ],
    "outdoor_trees": [
        {"id": 9, "name": "Neem Tree", "price": 120, "image_url": "https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=2070&auto=format&fit=crop", "category": "Outdoor Trees"},
        {"id": 10, "name": "Coconut Palm", "price": 350, "image_url": "https://images.unsplash.com/photo-1528183429752-a97d0bf99b5a?q=80&w=2070&auto=format&fit=crop", "category": "Outdoor Trees"}
    ],
    "decorative_plants": [
        {"id": 11, "name": "Money Plant", "price": 99, "image_url": "https://images.unsplash.com/photo-1545241047-6083a3684587?q=80&w=1974&auto=format&fit=crop", "category": "Decorative Plants"}
    ],
    "cacti_succulents": [
        {"id": 12, "name": "Zebra Cactus", "price": 180, "image_url": "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?q=80&w=1948&auto=format&fit=crop", "category": "Cacti & Succulents"}
    ]
}

@categories_bp.route("/<category_name>", methods=["GET"])
def get_category_products(category_name):
    table_map = {
        "flower-plants": "flowers",
        "herbal": "herbal",
        "indoor": "indoor_plants",
        "outdoor": "outdoor_trees",
        "decor": "decorative_plants",
        "succulents": "cacti_succulents"
    }
    
    table_name = table_map.get(category_name)
    if not table_name: 
        return jsonify({"error": "Category not found"}), 404
        
    db = get_supabase()
    try:
        # Attempt to fetch from Supabase
        res = db.table(table_name).select("*").order("name").execute()
        return jsonify(res.data)
    except Exception as e:
        # Fallback to local mock data if Supabase fails (e.g. invalid keys or offline)
        print(f"⚠️ Supabase fetch failed for table '{table_name}': {e}. Returning mock data.")
        mock_data = MOCK_PRODUCTS.get(table_name, [])
        return jsonify(mock_data)
