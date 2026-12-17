# Mi dieta

Web estática (HTML + CSS + JS, sin servidor ni base de datos) pensada para iPhone.

## Publicar en GitHub Pages
1. Sube estos 4 archivos (`index.html`, `styles.css`, `app.js`, `diet.json`) a la raíz de un repositorio.
2. En el repo: **Settings → Pages → Deploy from a branch → main / (root)**.
3. Abre la URL en Safari y usa **Compartir → Añadir a pantalla de inicio**.

## Actualizar la dieta
Edita `diet.json` directo en GitHub (botón del lápiz) y haz *commit*. Al recargar, la app muestra los cambios.

- `semana`: plan base por día (`lunes` … `domingo`, sin tildes).
- `excepciones`: plan para una fecha concreta, que reemplaza al día de la semana. Ejemplo:
  `"excepciones": { "2026-12-25": { "kcal": 2500, "comidas": [ ... ] } }`
- Cada comida: `nombre`, `icono`, `kcal`, `items` (lista de textos).
  Opcionales: `max: true` ("Máx."), `aprox: true` ("≈"), `libre: true`, `nota`.
  Sin `kcal` se muestra "Libre"; con `items: []` se muestra como "Sin comida".

## Seguimiento
Lo que marcas se guarda solo en tu iPhone (localStorage), por fecha. No se sincroniza con otros dispositivos.
Si cambias la lista de alimentos de un día que ya marcaste, las marcas de ese día pueden quedar desalineadas; usa "Reiniciar el día".
