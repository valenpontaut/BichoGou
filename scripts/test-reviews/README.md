# Scripts de Testing para Reviews

Scripts de Node.js para probar las funciones del servicio de reviews sin necesidad de tener un frontend.

### Importante
Se usa un review-node.ts en lugar del original porque sino no podia ejecutar los scripts, si se hacen cambios en el archivo original, se debe actualizar el de node, pedile a Claudia que te auyde :)

## Dependencias
tsx: Ejecutor de TypeScript para Node.js
``` bash
npm install -D tsx
```
luego se puede desinstalar con:
``` bash
npm uninstall -D tsx
```

## Scripts Disponibles

### 1. 📥 Ver Reviews (`fetch-reviews.ts`)

Obtiene y muestra todas las reviews de una experiencia con estadísticas.

```bash
# Con experienceId específico
npx tsx scripts/test-reviews/fetch-reviews.ts <experienceId>

# Sin argumentos (usa experiencia al azar)
npx tsx scripts/test-reviews/fetch-reviews.ts
```

### 2. ➕ Crear Review (`create-review.ts`)

Crea una review nueva seleccionando un usuario al azar de la base de datos.

**El script incluye automáticamente fotos desde la carpeta `/images` con 80% de probabilidad (1-3 fotos aleatorias).**

```bash
# Con experienceId específico
npx tsx scripts/test-reviews/create-review.ts <experienceId>

# Sin argumentos (usa experiencia al azar)
npx tsx scripts/test-reviews/create-review.ts
```
> **Nota:** Para probar la funcionalidad de fotos, asegúrate de tener imágenes en la carpeta `/images` en la raíz del proyecto. El script selecciona automáticamente entre 1-3 fotos al azar.

### 3. 🗑️ Eliminar Review (`delete-review.ts`)

Elimina una review específica y todas sus fotos asociadas.

```bash
npx tsx scripts/test-reviews/delete-review.ts <experienceId> <reviewId>
```

## Rating Update Functions

**Deploy:**
```bash
cd functions
npm run build
firebase deploy --only functions
```

**Verificar funciones activas:**
```bash
firebase functions:list
```