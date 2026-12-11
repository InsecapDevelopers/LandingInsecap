# Videos HD del Team Building 2026

`/team-building-2026` usa de fondo de "Creciendo Juntos" un **mix del día**: tomas mezcladas de los videos del evento (juegos al aire libre, construcción por equipos, stands de cada país, bailes y obsequios). En escritorio alterna tríos de tomas verticales lado a lado con tomas horizontales a pantalla completa; en móvil, tomas verticales una tras otra. Hay también un **mix de la noche** (juegos nocturnos, luces y bailes) listo para el telón de la noche. Cada mix tiene dos versiones:

- **Liviana, en el repo** (`public/videos/team-building/*.mp4`, ≤ 200 KB por el contrato de `check-dist`): respaldo, ahorro de datos y la home.
- **HD, en DigitalOcean Spaces** (fuera de `dist`): 1080p en escritorio (~3,3 MB) y 720p en móvil (~1,3 MB). `VideoLoop` la intenta primero y, si no responde, usa la liviana.

## Subir o reemplazar los HD

Bucket `storageisecap`, carpeta `repositorio/catalogo-web/team-building-2026/`, con permiso **público** (Public read) y `Content-Type: video/mp4`:

| Archivo | Uso |
|---|---|
| `mix-dia-1080.mp4` | Portada (dentro de "Creciendo Juntos"), escritorio, 1920x1080 (~6,4 MB) |
| `mix-dia-720.mp4` | Portada, móvil, 720x1280 vertical (~2,9 MB) |
| `mix-noche-1080.mp4` | Telón de la noche, escritorio (~5 MB) |
| `mix-noche-720.mp4` | Telón de la noche, móvil (~1,9 MB) |

Comprobar: `curl -sI https://storageisecap.sfo2.digitaloceanspaces.com/repositorio/catalogo-web/team-building-2026/mix-dia-1080.mp4` debe responder `200` con `content-type: video/mp4`.

## Cómo se generan

Con `scripts/team-building-mix.sh`, desde las carpetas de descarga (OneDrive `tb-videos` y la descarga de Drive con `IMG_5466.MOV` e `IMG_5467.MOV`). Las tomas y sus segundos de inicio están al principio del script:

```bash
bash scripts/team-building-mix.sh ~/Downloads/tb-videos ~/Downloads/drive-download-20261207T124300Z-1-001
```

Deja los HD en `~/Downloads/team-building-2026-hd/` (para subir a Spaces), los livianos en `public/videos/team-building/` y los pósters en `public/images/team-building-2026/`.
