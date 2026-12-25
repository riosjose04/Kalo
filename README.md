# Kalo 🔥

Web estática (HTML + CSS + JS, sin servidor ni base de datos) para iPhone, con dos secciones: **Dieta** y **Rutina**.

## Publicar en GitHub Pages
1. Sube todos los archivos a la raíz de un repositorio (`index.html`, `styles.css`, `app.js`, `rutina.js`, `diet.json`, `rutina.json`).
2. **Settings → Pages → Deploy from a branch → main / (root)**.
3. Abre la URL en Safari y usa **Compartir → Añadir a pantalla de inicio**.

## Dieta (`diet.json`)
- `semana`: plan base por día (`lunes` … `domingo`, sin tildes). `excepciones`: plan para una fecha concreta (`"2026-12-25": {...}`).
- Comida: `nombre`, `icono`, `kcal`, `items` (lista de textos). Opcionales: `max`, `aprox`, `libre`, `nota`.

## Rutina (`rutina.json`)
Tiene seis bloques:

| Clave | Para qué sirve |
|---|---|
| `guia` | Textos de la guía rápida (RIR, tipos de serie, técnicas). |
| `grupos` | Un grupo muscular → `emoji` y `color`. Para crear uno nuevo, agrégalo aquí. |
| `ejercicios` | Catálogo: cada ejercicio se define **una sola vez** con un id. |
| `secciones` | Bloques reutilizables (por ejemplo `abdomen-con-carga`) que un día puede agregar al final. |
| `dias` | La rutina de cada día: `lunes` … `domingo`. Los días sin cargar van en `null`. |
| `excepciones` | Rutina para una fecha concreta, igual que en la dieta. |

### 1. Ejercicio en el catálogo (`ejercicios`)
```json
"press-plano-banca-con-mancuernas": {
  "nombre": "Press Plano Banca con Mancuernas",
  "tipo": "Fuerza",
  "grupo": "Pecho",
  "musculos": ["Pectoral", "Tríceps"],
  "imagen": "https://.../ejercicio.gif",
  "instrucciones": "Túmbate de espaldas en el banco plano..."
}
```
- El id (la clave) va en minúsculas, sin tildes ni espacios (usa guiones).
- `grupo` debe existir en `grupos`.
- `tipo`, `musculos`, `imagen` e `instrucciones` quedan ocultos tras el botón "Ver técnica".
- `imagen` (o `video`) acepta un **video** (`.mp4`, `.webm`, `.mov`) o una imagen/GIF. El video se reproduce solo, en bucle, mudo y sin controles del navegador, y solo se descarga al abrir "Ver técnica".
- Cualquier otra URL se muestra como enlace "Ver demostración".
- Si el servidor del video bloquea el uso desde otros sitios, guarda los `.mp4` en una carpeta del repo (por ejemplo `videos/`) y usa la ruta relativa: `"imagen": "videos/pull-over.mp4"`.

### 2. Día (`dias`)
```json
"jueves": {
  "nombre": "Push 2",
  "emoji": "🏋️",
  "ejercicios": [
    { "ejercicio": "pec-deck", "series": [ ... ] },
    { "biserie": ["curl-invertido-de-biceps-con-mancuernas", "curl-concentrado-de-antebrazo-con-mancuerna"], "series": [ ... ] }
  ]
}
```
- Ejercicio normal: `"ejercicio": "<id>"`.
- Bi-serie: `"biserie": ["<id1>", "<id2>"]`. Las series se comparten (mismas reps y peso para ambos).
- El orden de la lista es el orden en pantalla.
- Sección especial: `"secciones": ["abdomen-con-carga"]` al final del día (también acepta un bloque completo en línea). Aparece con su propio encabezado después de los ejercicios normales.

### 3. Serie (`series`)
```json
{ "reps": "4-6", "tipo": "efectiva", "lb": 40, "kg": 18, "rir": 1, "descanso": "4-5 min" }
```
| Campo | Valores |
|---|---|
| `reps` | Texto: `"6"`, `"6-8"` o `"Al fallo"`. |
| `tipo` | `"aproximada"` o `"efectiva"`. |
| `lb` / `kg` | Números. Si omites `kg`, se calcula desde `lb`. |
| `peso` | Opcional, texto libre si no hay peso (ej. `"Sin peso"`). Con solo `kg` se muestra en kg y se calcula la conversión a lb. |
| `rir` | Número (0, 1, 2…). Define el color: 0 rojo, 1-2 naranja, 3-4 amarillo, 5+ azul. |
| `descanso` | `"2 min"`, `"4-5 min"` o `"90 s"`. Al marcar la serie arranca el temporizador (con el valor mayor del rango). |
| `dropset` | Opcional: `{ "reps": "2-4", "lb": 35, "kg": 15.8 }`. |

## Seguimiento
Lo que marcas se guarda solo en tu iPhone (localStorage), por fecha y por sección. No se sincroniza con otros dispositivos.
Si cambias la lista de alimentos o series de un día que ya marcaste, las marcas pueden desalinearse: usa "Reiniciar el día".
