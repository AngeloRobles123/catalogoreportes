import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

app = Flask(__name__)
# Permitir específicamente el frontend de Vite en 5173
CORS(app, resources={r"/api/*": {"origins": ["http://localhost:5173", "http://127.0.0.1:5173"]}})

# Configuración de Supabase
url: str = os.environ.get("SUPABASE_URL", "")
key: str = os.environ.get("SUPABASE_KEY", "")

# Cliente global
supabase: Client = None

try:
    if url and key:
        supabase = create_client(url, key)
    else:
        print("ERROR: SUPABASE_URL o SUPABASE_KEY no definidos en .env")
except Exception as e:
    print(f"Error inicializando cliente de Supabase: {str(e)}")

@app.route('/api/health', methods=['GET'])
def health_check():
    """Valida la configuración del servidor y conexión con Supabase"""
    status = {
        "flask": "running",
        "env_vars": {
            "SUPABASE_URL": "ok" if url else "missing",
            "SUPABASE_KEY": "ok" if key else "missing"
        },
        "supabase_client": "initialized" if supabase else "failed"
    }
    
    if supabase:
        try:
            # Intento de consulta mínima para probar conexión real
            test = supabase.table("reports").select("id").limit(1).execute()
            status["supabase_connection"] = "connected"
            status["record_count_hint"] = len(test.data)
        except Exception as e:
            status["supabase_connection"] = f"error: {str(e)}"
    
    return jsonify(status)

@app.route('/api/reports', methods=['GET'])
def get_reports():
    if not supabase:
        return jsonify({"error": "Servidor no configurado para Supabase. Revise el archivo .env"}), 500
    
    try:
        query = supabase.table("reports").select("*, descripcion, screenshots")
        
        area = request.args.get('area')
        sub_area = request.args.get('sub_area')
        search = request.args.get('search')
        
        if area and area != 'All':
            query = query.eq("area", area)
        if sub_area and sub_area != 'All':
            query = query.eq("sub_area", sub_area)
            
        response = query.execute()
        reports = response.data or []
        
        if search:
            search = search.lower()
            reports = [
                r for r in reports 
                if search in r['name'].lower() or search in r['owner'].lower()
            ]
            
        return jsonify(reports)
    except Exception as e:
        print(f"DEBUG Error in /api/reports: {str(e)}")
        return jsonify({"error": f"Error de consulta en Supabase: {str(e)}"}), 500

@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    if not supabase:
        return jsonify({"error": "No configurado"}), 500
        
    try:
        response = supabase.table("reports").select("*").execute()
        data = response.data or []
        
        total_reports = len(data)
        
        area_counts = {}
        for r in data:
            area = r['area']
            area_counts[area] = area_counts.get(area, 0) + 1
        
        reports_by_area = [
            {"area": k, "count": v} 
            for k, v in sorted(area_counts.items(), key=lambda item: item[1], reverse=True)
        ]
        
        owner_counts = {}
        for r in data:
            owner = r['owner']
            owner_counts[owner] = owner_counts.get(owner, 0) + 1
        
        reports_by_owner = [
            {"owner": k, "count": v} 
            for k, v in sorted(owner_counts.items(), key=lambda item: item[1], reverse=True)
        ][:5]
        
        sub_areas = set(r['sub_area'] for r in data)
        
        top_owner = reports_by_owner[0]['owner'] if reports_by_owner else "Sin asignar"

        return jsonify({
            "total_reports": total_reports,
            "reports_by_area": reports_by_area,
            "reports_by_owner": reports_by_owner,
            "areas_count": len(area_counts),
            "sub_areas_count": len(sub_areas),
            "top_owner": top_owner
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
