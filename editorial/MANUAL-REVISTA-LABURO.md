# Manual de la revista de LABURO

Lo usa el turno noche C (lunes, miércoles y viernes) para escribir notas del blog de LABURO (`content/blog/*.md`). Arrancó el 28/10/2026 con 16 notas.
Es la versión LABURO del manual de la revista de somosder-web. **No se toca `editorial/` ni el blog de somosder-web**: esto es solo de LABURO.

## Para quién escribimos
Cuatro lectores, los mismos cuatro caminos de la home:
1. **Quien contrata** (productora, agencia, marca, empresa): quiere saber cuánta gente, qué perfil, cuánto sale, cómo no fallar.
2. **Quien trabaja en eventos**: quiere entrar, conseguir más fechas, saber cómo se cobra y qué le piden.
3. **Proveedores** (sonido, catering, estructuras, seguridad): quieren que los encuentren y les pidan precio.
4. **Salones**: quieren que los encuentren por capacidad y zona.

## Pilares (rotar entre ellos)
- **Dimensionar y armar el equipo** (contrata).
- **Oficios por dentro**: qué hace cada puesto y qué le piden (trabaja).
- **Papeles y normas**: carnet de manipulador, contrato eventual, admisión y permanencia, seguridad privada. Solo con fuente oficial.
- **Proveedores y salones**: cómo pedir precio, cómo comparar, cómo elegir.
- **Temporadas**: fin de año, verano, congresos de marzo a noviembre. Publicar un mes antes.

## Reglas duras
- Castellano rioplatense con voseo. Concreto, útil, sin relleno ni frases de marketing.
- **Nunca guion largo (—) ni semiguion (–).** Paréntesis, comas o dos puntos.
- Solo funciones de LABURO que existen: verificarlas en el código antes de nombrarlas (`app/`, `lib/`). Lo que la home dice es lo único que se afirma del negocio (+1.100 postulantes, +100 eventos, +150.000 asistentes, 6 países, gratis).
- **No afirmar** comisiones, pagos dentro de la app, seguros, ART, plazos de cobro de terceros, verificación de antecedentes ni cantidad de proveedores o salones publicados. «El pago en 10 días hábiles» vale solo cuando contrata SOMOS DER: no generalizar.
- Datos del mundo (leyes, montos, tarifas): solo con fuente oficial que se haya abierto, y lista «Fuentes» al pie. Sin fuente, afuera. Nunca tarifas de mercado inventadas.
- No nombrar clientes de DER (ver memoria de clientes que no se nombran). Sin testimonios ni casos inventados.
- 800 a 1.200 palabras, `##` para subtítulos, 4 o 5 FAQ en el frontmatter (respuestas de 2 a 4 oraciones que se entiendan solas: son las que citan Google y las IA).

## Plantilla del frontmatter
Copiar el de cualquier nota de `content/blog/`: title, description (140 a 160 caracteres), metaTitle (hasta ~60, termina en «| LABURO»), slug (= nombre del archivo), canonical `https://laburo.somosder.ar/blog/<slug>`, kicker, date, readingTime, order (el siguiente libre), lang: es, faqs. Sin `audiencia` (eso es solo de `content/para/`).

## Enlaces
- Cada nota enlaza al menos a una página `/para/<slug>` y a una nota del blog, y termina con el camino que corresponde (`/sumate`, `/registrar-productora`, `/servicios`, `/salones`).
- Al publicar una nota, sumarla en `PARA_POR_NOTA` de `lib/para.ts` (bloque «Para tu caso» al pie de la nota).

## Antes de publicar
1. Validar: `yaml.safe_load` del frontmatter, 0 guiones largos, enlaces internos que existan.
2. `npx tsc --noEmit`, eslint de `app` y `lib`, `next build`.
3. Probar a 320, 390 y 1366 px (tablas y URLs largas ya tienen arreglo en `globals.css`).
4. Publicar, verificar 200 en producción, que esté en `/sitemap.xml` y `/llms.txt`, y mandar a IndexNow (clave en `public/94763d2734274822aec29fcd0449c819.txt`).

## Publicadas el 28/10 (no repetir)
Ley 26.370 (admisión y permanencia), bartenders para evento corporativo, brief de promotoras, stage manager, fiesta de fin de año de empresa, app para trabajar en eventos, seguridad privada en CABA, de staff a coordinador, runner, stand en feria. Página /para nueva: planilla y WhatsApp o LABURO.

## Publicadas el 30/10, noche adelantada (no repetir)
Montaje y desmontaje (cómo cuidarte), trabajar en eventos en verano en la costa, cómo evaluar al staff después del evento, cómo describir tu salón, monotributo para trabajar en eventos (cifras de ARCA vigentes desde el 1/08/2026: revisar en cada recategorización, febrero y agosto), personal de limpieza, staff para un casamiento, staff para un festival al aire libre, trabajar de bartender en eventos, staff para un evento deportivo, trabajar de mozo en eventos, fiesta de 15, lanzamiento de producto, recital o show en vivo, volver a casa de madrugada, trabajar siendo estudiante, casting de promotoras, contestar una consulta de salón, salón en temporada de fin de año, trabajar después de los 40, organizar los pagos del staff, evento en un hotel, proveedores en fin de año, feria gastronómica, evento de verano en la costa, quinta o salón con pileta, preparar la visita al salón, qué llevar si trabajás de staff, bajarte de un evento que aceptaste, evento infantil, inauguración de un local, técnico de sonido o luces, fotógrafo o filmmaker, alquiler de mobiliario, catering, activación en un shopping, evento en otra provincia, recepcionista o host, seguridad o control, sonido e iluminación (proveedores), carpas y estructuras (proveedores). Páginas /para nuevas: agencia de promotoras o plataforma; portales de empleo o LABURO (para quien trabaja). Otra sesión publicó la misma noche: temporada alta de diciembre, coordinador de staff, congreso o convención, dress code, ficha de proveedor, habilitación de salón en CABA, responder un pedido de presupuesto (mirar `content/blog/` antes de elegir tema).
- El pool se dice «más de 1.100 postulantes» (la home muestra +1.200; las notas viejas decían 680 y se corrigieron).

## Imagen para compartir
Cada nota y cada página /para genera sola su imagen con el título (`app/blog/[slug]/opengraph-image.tsx`, `lib/og.tsx`). No hay que hacer nada al publicar.

## Próximos temas (priorizados, 28/10 a la mañana)
1. Staff para eventos en Misiones y en Bariloche (solo si Franco dice dale a la decisión C-1; hay pool real ahí).
2. Agencia de promotoras o plataforma: comparativa honesta (página /para, como la de planilla y WhatsApp).
3. Qué hace un guardarropa en un evento y cómo se organiza.
4. Hostess y recepción en eventos corporativos: qué se pide.
5. Cómo armar un equipo de sampling o degustación (si se toca alcohol, Ley 24.788 abierta).
6. Montaje y desmontaje: qué pide el oficio y cómo se cuida el cuerpo (solo con fuente oficial de la SRT si se dan datos).
7. Traductores e intérpretes en congresos: qué perfil y cuántos.
8. Temporada de verano en la costa: cómo conseguir trabajo en eventos (publicar en noviembre, sin datos inventados).
9. Cómo evaluar al staff después del evento (favoritas con nota en LABURO).
10. Para salones: cómo describir tu espacio para que te encuentren (capacidad, zona, fotos).

## Publicadas el 30/10 a la mañana, relevo C8 (no repetir)
Staff para un evento de gaming o esports, valet parking en un evento (Ley 24.449 abierta), trabajar de animador/a en eventos infantiles, trabajar en eventos los fines de semana con otro trabajo, plan B de lluvia para el staff de un evento al aire libre (alertas del SMN), staff para un desfile o evento de moda. El cierre de cada nota (BlogCta) ya no dice «CV a la vista»: dice que el equipo de LABURO arma el staff.
Tanda 2 del C8 (oficios para quien trabaja): barista, cocinero/a o ayudante de cocina, técnico/a de video, LED o switcher, valet parking o chofer, maître o jefe de salón, sommelier. Además se corrigieron 20 páginas que decían «la productora te busca o filtra por rol»: el staff lo arma el equipo de LABURO con el pool. Decir «el equipo que arma el staff busca por rol» o «te llegan ofertas».

## Publicadas por la revista automática (no repetir)
- 09/11: trabajar en eventos en diciembre, temporada alta para quien trabaja (es + en/pt/fr/it, order 98).
- 14/11 (reposición del miércoles 11; el viernes 13 tampoco salió por la caída de las tareas): menores de 18 en el staff de un evento, qué permite la ley con 16 y 17 años (Papeles y normas; Ley 26.390 en Infoleg + FAQ del Ministerio de Capital Humano; es + en/pt/fr/it, order 99).
- 16/11: trabajar de cajero en eventos, qué hacés y qué te piden (Oficios, para quien trabaja; sin datos de terceros ni leyes; es + en/pt/fr/it, order 100).
- 25/11: escenario o tarima para un evento, qué pedirle al proveedor (Proveedores y salones, para quien contrata; rubro Escenario y estructuras de /servicios; sin leyes ni cifras; es + en/pt/fr/it, order 101). El `next build` local ahora falla en `next/font` (no baja Google Fonts desde el servidor): validar con tsc + eslint y mirar el build de Vercel.
- 27/11: briefing del staff antes del evento, qué decir y cómo darlo (Dimensionar y armar el equipo, para quien contrata; sin leyes ni cifras; es + en/pt/fr/it, order 102). El control visual del pre-push pasó (685 páginas).
- 30/11: trabajar de asistente de producción en eventos, qué hacés y qué te piden (Oficios, para quien trabaja; rol «Asistente de producción» de lib/oficios.ts; sin leyes ni cifras; es + en/pt/fr/it, order 103). Control visual del pre-push en verde (690 páginas).
- 02/12: calor en un evento al aire libre, cómo cuidar al staff (Temporadas, para quien contrata; fuentes del Ministerio de Salud abiertas: olas de calor, golpe de calor, protegerse del sol; campo «Otros requisitos» de cada búsqueda para pedir qué llevar; es + en/pt/fr/it, order 104). Control visual del pre-push en verde (695 páginas), IndexNow 200.
- 04/12: vajilla y mantelería para un evento, qué pedirle al proveedor (Proveedores y salones, para quien contrata; rubro «Vajilla y mantelería» de /servicios; sin leyes ni cifras; es + en/pt/fr/it, order 105). Control visual del pre-push en verde (700 páginas), IndexNow 200.
- 07/12: staff bilingüe para un evento con extranjeros, qué puestos y cómo pedirlo (Dimensionar y armar el equipo, para quien contrata; campo «Otros requisitos» de cada búsqueda para pedir idioma y nivel; sin leyes ni cifras; es + en/pt/fr/it, order 106).
- 09/12: trabajar de bachero en eventos, qué hacés y qué te piden (Oficios, para quien trabaja; rol «Bachero/a» de lib/oficios.ts; menciona /empleos; sin leyes ni cifras; es + en/pt/fr/it, order 107). Control visual del pre-push en verde (1319 páginas), IndexNow 200. En un worktree el pre-push necesita copiar el .env.local del checkout principal (sin él falla /sitemap.xml por supabaseUrl); borrarlo después.
- 11/12: staff para un evento en enero, cómo armarlo con medio equipo de vacaciones (Temporadas, para quien contrata; búsquedas por rol y Favoritos; sin leyes ni cifras; es + en/pt/fr/it, order 108). Control visual del pre-push en verde (1326 páginas) al segundo intento: falló una vez en `next/font` (Google devolvió una URL de fuente sin extensión). IndexNow 200.
- 14/12: climatización para un evento, qué pedirle al proveedor (Proveedores y salones, para quien contrata; rubro «Climatización» de /servicios; sin leyes ni cifras; es + en/pt/fr/it, order 109). Control visual del pre-push en verde (1337 páginas) al tercer intento: los dos primeros fallaron en `next/font` (Google devolvió una URL de fuente sin extensión; se arregla solo reintentando). IndexNow 200.
- 16/12: trabajar de stagehand en eventos, qué hacés y qué te piden (Oficios, para quien trabaja; rol «Stagehand» de la categoría Técnica del formulario de /sumate, lib/data/oficios.ts; menciona /empleos; sin leyes ni cifras; es + en/pt/fr/it, order 110). Control visual del pre-push en verde (1344 páginas) al primer intento, IndexNow 200. Ojo: «Acomodador/a» y «Orientador/a» están en el pool pero NO se pueden marcar en /sumate (solo «Otro»): no escribir esa nota diciendo «marcá Acomodador».
- 18/12: cómo escribir una búsqueda de staff para un evento y que se postule la gente correcta (Dimensionar y armar el equipo, para quien contrata; campos reales del formulario de búsquedas de app/(portal)/tablero/[gigId]/busquedas: rol, cuántas personas, pago por persona, horario, vestimenta, comida, traslado, forma y plazo de pago, otros requisitos; la declaración de no discriminar de components/aviso-no-intermediamos.tsx; sin leyes ni cifras; es + en/pt/fr/it, order 111). Control visual del pre-push en verde (1353 páginas) al primer intento, IndexNow 200.
