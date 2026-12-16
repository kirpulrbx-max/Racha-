# Racha

Contador de hábitos visual para iPhone. Desliza a los lados: cada hábito tiene su propio dibujo que se llena, crece o se enciende.

| Hábito | Cómo cuenta | Dibujo |
|---|---|---|
| Sin refresco | Tiempo desde el último refresco | Botella que se llena hasta la siguiente meta (1, 3, 7, 14, 30… días) |
| Comiendo sano | Tiempo sin comida chatarra | Planta que crece y florece |
| Entrenando | Cronómetro + racha de días | Barra: un disco por cada 5 horas |
| Agua | Vasos al día (meta 8) | Vaso con olas |
| Dormir temprano | Sí/No cada mañana | Una estrella por noche |
| Leer | Páginas al día (meta 20) | Pila de libros |
| Meditar | Cronómetro | Esfera que respira 4 s / 4 s |
| Skincare | Mañana y noche | Sol y luna |
| Caminar | Sí/No 8,000 pasos | Huellas en el camino |
| Frutas y verduras | Porciones al día (meta 5) | Tazón de frutas |

Los datos se guardan solo en el teléfono (localStorage).

## Desarrollo

```
npm install
npm run dev
npm run build
```

## Instalar en el iPhone

Publica la carpeta en Vercel (detecta Vite solo), abre el link en Safari → Compartir → Agregar a pantalla de inicio.
