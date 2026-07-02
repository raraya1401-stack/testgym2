# FUERZA — App de entrenamiento

App para llevar tu plan de gimnasio: elegís el día, cargás el peso que usaste
en cada serie, y un cronómetro te avisa cuándo terminó el descanso.

No tiene backend ni base de datos externa: todo se guarda en el `localStorage`
del navegador del celular/PC donde la uses. Es simple y gratis, pero el
progreso **no se sincroniza entre dispositivos** — si la abrís en el celu y en
la compu, cada uno tiene su propio historial.

## Archivos

- `index.html` — estructura de las 5 pantallas (bienvenida, días, entrenamiento, progreso, mi plan)
- `style.css` — todo el estilo (tema oscuro + acento verde-lima, como el diseño que pasaste)
- `data.js` — **tu plan de entrenamiento**, tal cual lo leí de tu PDF (Araya, Rodrigo)
- `app.js` — toda la lógica (navegación, guardado, cronómetro)

## ⚠️ Revisá `data.js` antes de usarla

Pasé la tabla del PDF a código a mano. Es la única parte que puede tener algún
error de tipeo/lectura (algún "4x8" que en realidad era "4x6", por ejemplo).
Abrí `data.js`, comparalo con tu PDF original, y corregí lo que haga falta —
el formato está explicado arriba de cada bloque, es solo texto plano.

## Cómo probarla en tu compu (antes de subirla)

No hace falta instalar nada. Dos opciones:

1. Doble click en `index.html` y se abre en el navegador. (Puede que el navegador
   bloquee la carga de `data.js`/`app.js` por seguridad de "file://" — si pasa eso, usá la opción 2)
2. Con Python instalado, desde la carpeta del proyecto:
   ```
   python3 -m http.server 8000
   ```
   y abrís `http://localhost:8000` en el navegador.

## Cómo desplegarla en GitHub Pages

1. Creá un repositorio nuevo en GitHub (puede ser público o privado).
2. Subí estos 4 archivos a la raíz del repo (`index.html`, `style.css`, `data.js`, `app.js`).
   Por la web de GitHub: botón **Add file → Upload files**, arrastrás los 4 archivos, y **Commit**.
3. Andá a **Settings → Pages** (menú de la izquierda).
4. En **Source**, elegí **Deploy from a branch**, rama `main`, carpeta `/ (root)**, y **Save**.
5. Esperá 1-2 minutos. GitHub te va a dar una URL tipo:
   `https://tu-usuario.github.io/nombre-del-repo/`
6. Abrila desde el celu y agregala a la pantalla de inicio (Safari/Chrome → "Agregar a pantalla de inicio") para que se sienta como una app.

## Cómo usarla

1. **Bienvenida**: ves el resumen de tu plan (objetivo, fechas, observaciones).
2. **Entrenar**: elegís la semana (1 a 4) arriba, y el día (1, 2 o 3).
3. **Ejercicios del día**: tocás un ejercicio para desplegarlo. Vas cargando el
   peso que usaste en cada serie (se guarda solo). Tocás "Descansar" y arranca
   el cronómetro circular con play/pausa; cuando termina vibra y avisa. También
   podés tocar "Siguiente ejercicio" en cualquier momento para saltar sin esperar.
4. **Progreso**: mirás cuántas sesiones hiciste y el historial de pesos por
   ejercicio, semana a semana.
5. **Mi plan**: el detalle completo y un ajuste de los tiempos de descanso por
   defecto (Activación vs Núcleo de desarrollo), si querés cambiarlos.

## Personalización rápida

- **Cambiar colores**: en `style.css`, arriba de todo, las variables `--bg`,
  `--accent`, etc.
- **Cambiar el plan** (otro mes, otros ejercicios): editar `data.js`.
- **Borrar tu progreso**: botón "Borrar todo mi progreso guardado" en la
  pantalla de bienvenida o en "Mi plan".
