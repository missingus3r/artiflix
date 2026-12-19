# ArtiFlix

Una selección curada a mano de cine, cortos y series hechos con inteligencia artificial. Solo entra lo que vale la pena ver.

**Sitio:** https://missingus3r.github.io/artiflix/

## Cómo funciona

- Es un sitio estático (HTML + CSS + JS, sin build) servido por GitHub Pages.
- El catálogo vive en [`catalog.json`](catalog.json): cada título tiene creador, herramienta con la que se hizo, género, duración, fecha y el link a la publicación original.
- Los videos se muestran **embebidos desde la publicación original**, con crédito y link al creador. ArtiFlix no aloja los videos.
- Los que la plataforma marca con restricción de edad no se pueden embeber sin iniciar sesión: se muestran con un aviso y un link para verlos en la plataforma.

## Agregar un título

Sumar un objeto a `items` en `catalog.json`:

```json
{
  "id": "<id de la publicación>",
  "title": "Título",
  "creator": "usuario",
  "creatorName": "Nombre visible",
  "creatorUrl": "https://www.instagram.com/usuario/",
  "tool": "Higgsfield",
  "genre": "anime | scifi | terror | comedia | cortos",
  "duration": "1:23",
  "date": "AAAA-MM-DD",
  "platform": "instagram | youtube",
  "url": "https://www.instagram.com/reel/<id>/  ·  https://www.youtube.com/watch?v=<id>",
  "embed": "https://www.instagram.com/reel/<id>/embed/  ·  https://www.youtube-nocookie.com/embed/<id>",
  "poster": "assets/posters/<id>.jpg",
  "restricted": false,
  "featured": false,
  "description": "Una o dos frases."
}
```

## Creadores

Todo el contenido pertenece a sus autores. Si sos creador y querés que agreguemos, corrijamos o saquemos algo, abrí un [issue](https://github.com/missingus3r/artiflix/issues).
