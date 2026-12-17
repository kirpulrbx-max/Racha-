# Racha

Contador de hábitos visual para iPhone. Desliza a los lados: cada hábito tiene su propio dibujo que se llena, crece o se enciende.

| Hábito | Cómo cuenta | Dibujo |
|---|---|---|
| Sin refresco | Tiempo desde el último refresco | Botella que se llena cada día; las llenas se forman detrás como pinos de bolos |
| Sin dulce | Tiempo desde el último dulce | Frasco que guarda un caramelo por día |
| Comiendo sano | Tiempo sin comida chatarra | Planta que crece y florece |
| Entrenando | Cronómetro + racha de días | Barra: un disco por cada 5 horas |
| Agua | Vasos al día (meta 8) | Vaso con olas |
| Dormir temprano | Sí/No cada mañana | Una estrella por noche |
| Caminar | Sí/No 4,000 pasos (ajustable) | Huellas en el camino |
| Frutas y verduras | Porciones al día (meta 5) | Tazón de frutas |

Los datos se guardan solo en el teléfono (localStorage). Tiene efectos de sonido que se apagan en Ajustes.

## Desarrollo

```
npm install
npm run dev
npm run build
```

## Instalar en el iPhone

Publica la carpeta en Vercel (detecta Vite solo), abre el link en Safari → Compartir → Agregar a pantalla de inicio.

## Recordatorios (notificaciones)

Funcionan en iPhone con iOS 16.4 o más nuevo, con la app agregada a la pantalla de inicio.

1. Abre Racha desde su ícono → campana (arriba a la derecha) → **Activar notificaciones** → **Copiar código**.
2. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**. Name `RACHA_PUSH`, pega el código, **Add secret**.
3. Prueba: pestaña **Actions → Recordatorios → Run workflow**. Te llega una notificación.

Los envía `.github/workflows/recordatorios.yml` a horas fijas de Venezuela (UTC−4): 10:00, 13:00, 16:00, 18:00, 19:00, 21:00 y 22:30. Para cambiar horas o mensajes edita ese archivo y `scripts/recordatorios.mjs`.
