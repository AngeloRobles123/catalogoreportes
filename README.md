# Explorandes Reports Catalog

Catálogo central de reportes con diseño minimalista y elegante para Explorandes.

## Tecnologías
- **Frontend**: React (Vite) + Lucide Icons + Recharts
- **Backend**: Flask (API REST) + Supabase Python SDK
- **Database**: Supabase (PostgreSQL)

---

## Preparación de la Base de Datos

1. Ingrese a su proyecto en [Supabase](https://supabase.com/).
2. Abra el **SQL Editor**.
3. Copie y pegue el contenido de `SQL/setup.sql`.
4. Ejecute el script para crear la tabla `reports` y poblarla con los datos iniciales.

---

## Configuración del Backend (Flask)

1. Navegue a la carpeta `backend`:
   ```bash
   cd backend
   ```
2. Cree un entorno virtual (opcional pero recomendado):
   ```bash
   python -m venv venv
   source venv/bin/activate  # En Windows: venv\Scripts\activate
   ```
3. Instale las dependencias:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure las variables de entorno en un archivo `.env` (use `.env.example` como base):
   ```env
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_KEY=your-anon-key
   ```
5. Inicie el servidor:
   ```bash
   python app.py
   ```
   El backend correrá en `http://localhost:5000`.

---

## Configuración del Frontend (React)

1. Navegue a la carpeta `frontend`:
   ```bash
   cd frontend
   ```
2. Instale las dependencias:
   ```bash
   npm install
   ```
3. Inicie el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   El frontend correrá en `http://localhost:5173`.

---

## Solución de Problemas (Data Flow)

### 1. El catálogo muestra "0 reportes"
Si la interfaz carga pero no ves datos:
- **Verifica RLS en Supabase**: Ve a tu tabla `reports` en el dashboard de Supabase -> **RLS** (Row Level Security). Si está activado y no tienes políticas, Supabase devolverá 0 filas por seguridad. **Desactiva RLS** para pruebas iniciales o añade una política que permita `SELECT` a todos.
- **Prueba el Health Check**: Abre `http://localhost:5000/api/health` en tu navegador. Debería decir `"supabase_connection": "connected"`.
- **Revisa la Consola (F12)**: En tu navegador, presiona F12 y ve a la pestaña "Console". He añadido logs detallados que te dirán el error exacto.

### 2. Error de Conexión
- Asegúrate de que el backend esté corriendo en una terminal con `python app.py`.
- Verifica que el archivo `.env` en la carpeta `backend` tenga las claves correctas.
