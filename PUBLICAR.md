# Cómo publicar la app de gildas (GitHub Pages, gratis y pública)

La app es una página web normal: se abre en cualquier móvil, sin instalar nada y sin contraseñas.
GitHub Pages la aloja gratis, sin anuncios y sin caducidad, en una dirección como:

    https://TU-USUARIO.github.io/gildas/

## 1. Crear la cuenta (una sola vez)
1. Entra en https://github.com y pulsa **Sign up**.
2. Elige bien el **nombre de usuario**: aparecerá en la dirección de la app (y en el QR).

## 2. Crear el repositorio
1. Arriba a la derecha, **+ → New repository**.
2. Nombre: `gildas`.
3. Marca **Public** (es obligatorio para que sea gratis y cualquiera pueda entrar).
4. Pulsa **Create repository**.

## 3. Subir los archivos
1. En el repositorio vacío, pulsa el enlace **uploading an existing file**.
2. Arrastra **todo el contenido** de la carpeta `app_gildas` (no la carpeta en sí):
   `index.html`, `app.js`, `data.js`, `gilda_draw.js`, `librito.pdf` y la carpeta `img`.
3. Abajo, pulsa **Commit changes**.

## 4. Activar la web
1. En el repositorio: **Settings → Pages**.
2. En *Branch* elige **main** y carpeta **/ (root)**. Pulsa **Save**.
3. Espera 1-2 minutos y recarga: arriba saldrá *Your site is live at https://TU-USUARIO.github.io/gildas/*.
4. Ábrela en el móvil para comprobarla.

## 5. El QR
Pásale la dirección a Claude: generará el QR y lo pondrá en la última página del librito.
La dirección no cambia nunca, así que el QR impreso seguirá funcionando aunque actualices la app.

## Cambiar cosas más adelante
- Textos, precios y productos: todo está en `data.js`.
- Para actualizar: en GitHub abre el archivo, pulsa el lápiz ✏️, cambia y **Commit changes**; o vuelve a subirlo con *Add file → Upload files*.
- Cuando el librito esté terminado, sube el nuevo `librito.pdf` (versión ligera) para sustituir el actual.
- La web tarda 1-2 minutos en actualizarse.

## A tener en cuenta
- Todo lo que subas es **público**: incluye tus fotos de gildas.
- La lista de la compra se marca y se guarda en el móvil de cada persona; no se comparte entre móviles.
