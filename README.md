# Calculadora de precios

Calculadora web para que los clientes armen su cotización de edición de video. Es una página estática: no necesita instalar nada ni un servidor.

## Estructura

```
index.html        La estructura de la página (qué cajas hay)
favicon.svg       Ícono de la pestaña (laptop con calculadora). Editable con cualquier editor de texto
favicon.ico       Respaldo para navegadores antiguos
favicon-32.png    Respaldo en PNG
apple-touch-icon.png  Ícono si alguien guarda la página en la pantalla de inicio del iPhone
css/
  tokens.css      Colores y tipografías (modo claro y oscuro)
  styles.css      Diseño: pantalla, teclas, cinta, distribución
js/
  config.js       PRECIOS, textos y tu número de WhatsApp  <- lo que más vas a editar
  core.js         Las cuentas (cómo se calcula el total, el resumen, el enlace de WhatsApp)
  app.js          La pantalla (dibuja teclas, pasos y cinta, y reacciona a los toques)
```

El orden en que se cargan los scripts importa: `config.js`, luego `core.js`, luego `app.js`.

## Qué archivo tocar según lo que quieras hacer

| Quiero… | Archivo |
|---|---|
| Subir o bajar un precio | `js/config.js` |
| Cambiar mi número de WhatsApp | `js/config.js` (bloque `contacto`) |
| Agregar un plan, extra o servicio | `js/config.js` |
| Cambiar los descuentos del paquete mensual | `js/config.js` (bloque `paquetes`) |
| Cambiar un texto (ayudas, pie de página, saludo) | `js/config.js` (bloque `textos`) |
| Cambiar colores o fuentes | `css/tokens.css` |
| Cambiar tamaños, espacios, forma de las teclas | `css/styles.css` |
| Cambiar cómo se calcula algo | `js/core.js` |
| Cambiar qué teclas salen en un paso | `js/app.js` (funciones `teclado...`) |
| Cambiar qué cajas existen en la página | `index.html` |

## Probarla en tu computadora

Haz doble clic en `index.html`. Funciona sin servidor. Si editas un archivo, guarda y recarga la página (F5).

Si la página sale vacía, abre las herramientas del navegador (F12) y mira la pestaña Consola: ahí aparece el error y la línea.

## Subir cambios (Git)

```
git add .
git commit -m "Describe el cambio"
git push
```

Cuando cambies precios, ponle una etiqueta a esa versión:

```
git tag precios-2027-01
git push origin precios-2027-01
```

El hosting vuelve a publicar solo después del `git push`.

## Notas

- Los precios están en un solo lugar (`js/config.js`). Si algo no coincide con tu lista de precios, revisa ese archivo.
- El botón de WhatsApp abre `wa.me/<tu número>` con el resumen ya escrito.
- No hay librerías externas. Lo único que carga de internet son las dos fuentes de Google Fonts; si no cargan, la página usa fuentes del sistema.
