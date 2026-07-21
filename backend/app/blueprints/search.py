from flask import Blueprint, request, jsonify
from database import get_supabase

search_bp = Blueprint("search", __name__)

@search_bp.route("/", methods=["GET"])
def search():
    q = request.args.get("q", "")
    if not q or not q.strip():
        return jsonify({"allResults": [], "totalResults": 0, "breakdown": {}})
    
    search_term = f"%{q}%"
    db = get_supabase()
    
    try:
        # Tables to search
        tables = [
            ("products", "Products", "/"),
            ("flowers", "Flowers", "/categories/flower-plants"),
            ("herbal", "Herbal & Medicinal", "/categories/herbal"),
            ("indoor_plants", "Indoor Plants", "/categories/indoor"),
            ("outdoor_trees", "Outdoor Trees", "/categories/outdoor"),
            ("decorative_plants", "Decorative", "/categories/decor")
        ]
        
        all_results = []
        breakdown = {}
        
        for table_name, source, link in tables:
            try:
                query = db.table(table_name).select("*")
                if table_name == "herbal":
                    query = query.ilike('name', search_term)
                else:
                    query = query.or_(f"name.ilike.{search_term},category.ilike.{search_term},description.ilike.{search_term}")
                
                res = query.limit(10).execute()
                data = res.data or []
                breakdown[table_name] = len(data)
                for item in data:
                    all_results.append({**item, "source": source, "categoryLink": link})
            except Exception as table_err:
                print(f"⚠️ Search failed on table '{table_name}': {table_err}")
                breakdown[table_name] = 0
                
        return jsonify({
            "allResults": all_results,
            "totalResults": len(all_results),
            "breakdown": breakdown
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500
