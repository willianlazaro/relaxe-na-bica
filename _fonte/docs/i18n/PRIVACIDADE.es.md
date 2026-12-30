# Política de Privacidad de Relaxe na Bica

**Última actualización: 30 de diciembre de 2026**

*Esta es una traducción. En caso de divergencia, prevalece la versión en portugués.*

Relaxe na Bica es una aplicación gratuita, sin anuncios, sin fines de lucro y de código abierto. Muestra y ayuda a mapear baños, bebederos y otras instalaciones públicas de agua y saneamiento, usando OpenStreetMap.

Esta política explica qué datos usa la aplicación, para qué, con quién se comparten y cuáles son tus derechos, conforme a la Ley General de Protección de Datos de Brasil (LGPD, Ley n.º 13.709/2018).

## 1. Resumen

- La aplicación **no tiene registro propio** y **no tenemos ningún servidor que guarde datos tuyos**.
- **En la aplicación, no hay anuncios, herramientas de análisis de uso ni venta de datos.** No sabemos quién la instaló, quién la usa ni qué hace cada persona en la aplicación.
- **El sitio cuenta las visitas con Google Analytics, solo si aceptas** en el aviso de cookies. Sin tu aceptación, no se mide nada.
- **La aplicación no sigue tus trayectos.** La ubicación se usa solo en el momento, con la aplicación abierta.
- Lo que la aplicación usa para funcionar **se queda en tu celular**.
- Lo que envías al mapa va a **OpenStreetMap**, un proyecto abierto, y **queda público, de forma permanente**. Eso incluye tu nombre de usuario, el lugar y la hora de cada edición.
- La aplicación **no usa fotos ni graba videos**, en ningún momento.
- La aplicación está **destinada a personas de 18 años o más**.

## 2. Responsable

- **Willian Lázaro Alves Muniz de Santana**, persona física, Salvador, Bahía, Brasil.
- Contacto, también para asuntos de privacidad: **contato@relaxenabica.com.br**

El proyecto es una iniciativa independiente, voluntaria y sin fines de lucro. El propósito de la aplicación es facilitar la visualización de baños, bebederos y otras instalaciones públicas y apoyar el mapeo colaborativo de esas instalaciones.

**Lo que llega hasta nosotros:**

- los correos que decidas enviarnos (apartado 3.9);
- por medio de un servicio contratado por el proyecto para entregar los archivos del mapa de fondo (Cloudflare R2, apartado 4.1), la dirección IP de tu dispositivo, como ocurre en cualquier acceso a internet. No usamos ese dato para identificar a personas.

Todo lo demás se queda en tu celular o va directamente de tu dispositivo a los servicios de terceros indicados en el apartado 4.2.

## 3. Qué datos usa la aplicación

### 3.1 Ubicación

- **Qué es:** la posición del celular, precisa o aproximada, según el permiso que des.
- **Cuándo:** solo con la aplicación abierta. No hay uso en segundo plano.
- **Para qué:** mostrar lo que hay cerca, calcular distancias y el tiempo estimado a pie y confirmar que estás en el lugar antes de agregar, verificar o quitar un punto.
- **Dónde queda:** la última posición se guarda solo en el celular, para que el mapa se abra más rápido. La aplicación no mantiene un historial de trayectos.
- **Adónde va:** la aplicación no traza rutas y no envía tu posición a ningún servicio de rutas. La distancia y el tiempo a pie se estiman en el propio celular. Al mover el mapa, la región visible se pide al servicio que entrega el mapa de fondo (apartado 4.1).
- **Base legal:** consentimiento (LGPD, art. 7, I).

Puedes denegar el permiso. La aplicación sigue funcionando, sin las funciones que dependen de tu posición.

### 3.2 Cuenta de OpenStreetMap (opcional)

Para enviar ediciones, inicias sesión con tu cuenta de OpenStreetMap. El inicio de sesión abre la página del propio OpenStreetMap en el navegador de tu celular. **La aplicación nunca ve tu correo de acceso ni tu contraseña.**

Después del inicio de sesión, OpenStreetMap entrega a la aplicación un token de acceso. La aplicación guarda en el celular:

- ese token de acceso;
- tu nombre de usuario, el número de la cuenta, la fecha de creación de la cuenta y el total de ediciones.

**Cerrar sesión** (Configuración > Cuenta) borra del dispositivo el token de acceso y esos datos. Eso **no cancela la autorización en OpenStreetMap**. Para cancelarla, entra en el sitio de OpenStreetMap, abre la configuración de tu cuenta y revoca el acceso de Relaxe na Bica en la lista de aplicaciones autorizadas.

- **Base legal:** ejecución del servicio que pediste (LGPD, art. 7, V).

### 3.3 Lo que envías al mapa

Cuando agregas, corriges, verificas o quitas un punto, la aplicación envía a OpenStreetMap:

- la posición del punto y las respuestas que diste (por ejemplo: gratuito, accesible, horario);
- un registro de la edición con tu **nombre de usuario**, **fecha y hora**, el nombre y la versión de la aplicación, el idioma, las etiquetas (hashtags) de la aplicación, de la campaña, si la hay, y tu hashtag personal, si creaste uno, y tu elección de no aparecer en la clasificación, si es el caso. Cuando deshaces un envío, la nueva edición lleva también una etiqueta que señala la edición deshecha, para que no cuente en la clasificación.

**Esta información es pública y queda en el historial del punto, en OpenStreetMap, de forma permanente**, bajo la licencia Open Database License (ODbL). Cualquier persona puede verla y reutilizarla.

**Atención:** como la aplicación pide que estés en el lugar para agregar, verificar o quitar un punto, tus ediciones muestran, juntas, tu nombre de usuario, el lugar y la hora. **Quien mire tu historial público puede deducir por dónde anduviste y cuándo.** Si eso es un problema para ti, no envíes ediciones, o usa una cuenta de OpenStreetMap que no revele tu identidad.

- **Base legal:** ejecución del servicio que pediste (LGPD, art. 7, V).

### 3.4 Avisos sin cuenta

Sin cuenta, puedes avisar de un problema. El aviso se convierte en una nota pública y anónima en OpenStreetMap, con el texto y la posición del punto. OpenStreetMap recibe la dirección IP del dispositivo. No escribas datos personales en el aviso.

- **Base legal:** ejecución del servicio que pediste (LGPD, art. 7, V).

### 3.5 Cámara

Se usa **solo** para leer el código QR de una invitación de campaña. La lectura se hace en el propio dispositivo, con una biblioteca de código abierto (ZXing). No se graba, guarda ni envía ninguna imagen.

- **Base legal:** consentimiento (LGPD, art. 7, I).

### 3.6 Notificaciones

Si lo activas, la aplicación muestra como máximo un recordatorio por semana para actualizar los puntos. El recordatorio se genera en el propio celular. No hay servidor de notificaciones.

- **Base legal:** consentimiento (LGPD, art. 7, I).

### 3.7 Datos que se quedan solo en el celular

- preferencias y configuración;
- puntos descargados de la ciudad y paquetes de mapa para usar sin internet;
- cola de envíos pendientes e historial de tus envíos;
- insignias y recuentos de tu perfil;
- campañas en las que participas o participaste;
- evaluaciones del protocolo DHAS (modo para investigación). **No van a OpenStreetMap** y solo salen del celular si exportas el archivo. El archivo lleva la fecha y el lugar de cada evaluación y, si tu cuenta está conectada, tu nombre de usuario de OpenStreetMap.

- **Base legal:** interés legítimo, para que la aplicación funcione (LGPD, art. 7, IX).

### 3.8 Clasificación

La clasificación se elabora en la propia aplicación, con datos **ya públicos** de OpenStreetMap: los nombres de usuario de quienes contribuyeron con la etiqueta de la aplicación, la cantidad de contribuciones y cuántas de ellas fueron acreditadas, es decir, verificadas en el lugar por otra persona. Para saberlo, la aplicación lee el registro y el historial público de esas ediciones. No hay servidor de clasificación.

En Configuración > Cuenta, puedes elegir **no aparecer en la clasificación**:

- esta decisión vale para las ediciones enviadas **después** de desactivar la opción. Llevan una etiqueta, y la aplicación de todas las personas deja de contarlas en la clasificación;
- las ediciones enviadas **antes** siguen contando;
- esta opción no borra tus ediciones públicas en OpenStreetMap.

- **Base legal:** interés legítimo, con datos hechos públicos por ti y con derecho de oposición mediante la opción anterior (LGPD, art. 7, IX y § 4).

### 3.9 Contacto

"Entrar en contacto" abre tu aplicación de correo (o te pide que elijas una) con un mensaje ya completado: versión de la aplicación, modelo del dispositivo, versión del sistema y ciudad seleccionada. Puedes borrar esos datos antes de enviar.

Si lo envías, recibimos tu dirección de correo y lo que escribiste. Lo usamos solo para responder y, en su caso, corregir o mejorar la aplicación. Los mensajes pasan por el reenvío de correo de Cloudflare y quedan en un buzón de Gmail (Google).

- **Conservación:** hasta 12 meses después del último contacto. Después, los borramos.
- **Base legal:** atención a tu petición (LGPD, art. 7, V) e interés legítimo en mantener y mejorar la aplicación (art. 7, IX).

### 3.10 Permisos de la aplicación en Android

- **Ubicación precisa y aproximada:** apartado 3.1.
- **Cámara:** apartado 3.5.
- **Notificaciones:** apartado 3.6.
- **Internet y estado de la red:** para descargar el mapa y los puntos y enviar ediciones cuando haya conexión.
- **Iniciar con el dispositivo, mantener activo y servicio en primer plano:** permisos técnicos del programador de tareas de Android, usados solo para el recordatorio semanal, cuando lo activas.

La aplicación no pide acceso a contactos, fotos, archivos, micrófono, teléfono ni mensajes.

### 3.11 El sitio relaxenabica.com.br

El sitio del proyecto tiene páginas sencillas, alojadas en GitHub Pages. No tiene formularios ni registro y no usa herramientas de publicidad.

Como en cualquier acceso a internet, GitHub recibe la dirección IP de quien visita el sitio y puede registrarla por seguridad, conforme a la [declaración de privacidad de GitHub](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement). Relaxe na Bica no recibe ni guarda esos registros.

Las páginas con mapa (la página Mapa y las páginas de ciudades) son la excepción: para funcionar, buscan el mapa de fondo en el almacenamiento del proyecto (Cloudflare R2, el mismo de la aplicación), los puntos en los servidores de Overpass y la ciudad buscada en Nominatim, de OpenStreetMap. Estos servicios reciben la dirección IP de quien abre la página, el área vista en el mapa y el nombre de la ciudad buscada. Para abrir más rápido, el contorno de las ciudades buscadas por el nombre queda guardado en tu navegador hasta 30 días.

**Cerca de mí.** La página Mapa tiene un botón que muestra los puntos cerca de ti. El navegador solo pide tu ubicación después de que tocas el botón, y puedes negarte. Cuando el dispositivo ofrezca esa opción, puedes elegir entre la ubicación exacta y la aproximada. En los dos casos, el mapa muestra los puntos más cercanos. La posición se usa en el momento, en el propio navegador, y no se guarda ni se envía a Relaxe na Bica ni a Google Analytics. En Brasil, el navegador también identifica en qué municipio estás, y el mapa abre sus puntos, como en una búsqueda por el nombre. Para eso, el nombre del municipio puede enviarse a Nominatim, que devuelve el contorno, y el área del municipio, a Overpass, cuando haga falta buscar los puntos del momento. La región vista en el mapa se pide al servicio del mapa de fondo. Fuera de Brasil, Overpass recibe un área aproximada, de unos 10 km hacia cada lado. Base legal: consentimiento (LGPD, art. 7, I).

**Enlaces de puntos.** El enlace que la aplicación genera al compartir un punto abre el mapa del sitio en ese punto. En teléfonos Android con la aplicación instalada, el mismo enlace abre la ficha en la aplicación. Para eso, Android verifica en el sitio un archivo público que confirma que la aplicación es del proyecto. Esta comprobación la hace el sistema del teléfono y no envía datos tuyos a Relaxe na Bica.

**Medición de visitas, solo con tu aceptación.** Para saber cuántas personas visitan el sitio y qué páginas se usan más, el sitio usa Google Analytics. En la primera visita, un aviso pregunta si aceptas. Si rechazas, Google Analytics no se carga y no se guarda ninguna cookie. El sitio funciona igual.

Si aceptas, Google Analytics guarda cookies de medición en tu navegador y recibe: las páginas vistas, los clics en enlaces de salida (con la dirección abierta, como la de un punto en OpenStreetMap) y en archivos descargados y el desplazamiento de la página. Del uso del mapa, recibe la ciudad, el estado, la región o el país consultado, si la consulta encontró puntos, no encontró o falló, cuánto tiempo tardó, el barrio elegido en la lista de barrios de la ciudad, el tipo del punto cuya ficha se abrió y si esa ficha informa horario, costo y accesibilidad. Del resto del sitio, recibe el mapa de barrio solicitado en PDF, las preguntas y listas abiertas, el cambio de idioma, los clics en los enlaces principales y en los enlaces de contacto (sin la dirección, el asunto ni el texto del mensaje), la lectura de un artículo hasta el final y la llegada a una dirección que no existe. Recibe también de dónde vino la visita, el idioma, el tipo de dispositivo y de navegador, y el país y la ciudad aproximados, estimados por la dirección IP. Lo que se envía es el lugar reconocido por el mapa, nunca el texto que escribiste en la búsqueda, ni tu ubicación, ni el identificador del punto. Google informa que no guarda la dirección IP. No vinculamos esos datos a tu nombre ni a una cuenta, y no se usan para anuncios.

Puedes cambiar de opinión en cualquier momento en **Preferencias de cookies**, en el pie del sitio. Al rechazar, el sitio borra las cookies de medición.

El sitio está registrado en Google Search Console y en Bing Webmaster Tools, que muestran al proyecto cómo aparece el sitio en las búsquedas. Estos servicios no colocan nada en el sitio y no reciben datos de quien lo visita.

## 4. Con quién se comparten los datos

Como en cualquier acceso a internet, cada servicio de abajo recibe la **dirección IP** de tu dispositivo.

### 4.1 Servicio contratado por el proyecto

| Servicio | Para qué | Qué recibe |
|---|---|---|
| Cloudflare R2 | Guardar y entregar los archivos del mapa de fondo | La región del mapa que estás viendo e IP |
| Cloudflare (reenvío de correo) y Gmail | Recibir los correos de contacto | El correo que envíes |

Cloudflare actúa en nombre del proyecto. No usamos los datos de conexión para identificar a personas.

### 4.2 Servicios de terceros, a los que tu dispositivo accede directamente

| Servicio | Para qué | Qué recibe |
|---|---|---|
| OpenStreetMap | Inicio de sesión, ediciones, avisos y consulta de ediciones | Token de acceso, ediciones, avisos e IP |
| Overpass | Buscar los puntos y las calles de la ciudad | El área consultada (ciudad o barrio) e IP |
| Nominatim | Buscar una ciudad por el nombre | El texto escrito en la búsqueda, la ciudad descargada en la aplicación (para obtener su contorno) o, en Cerca de mí, el nombre del municipio, e IP |
| Google Analytics, solo en el sitio y solo si aceptas | Contar las visitas y entender el uso del sitio | Páginas vistas, lugar consultado en el mapa y resultado de la consulta, barrio elegido, tipo del punto abierto, PDF solicitado, clics en enlaces y contactos, cambio de idioma, lectura de artículo, origen de la visita, dispositivo, navegador, idioma, cookies de medición e IP |
| Tu aplicación de mapas | "Ir al punto", si lo eliges | La posición del destino |

**Cada servicio tiene su propia política de privacidad:**

- OpenStreetMap y Nominatim (OpenStreetMap Foundation): <https://osmfoundation.org/wiki/Privacy_Policy>
- Overpass (overpass-api.de), mantenido por FOSSGIS: <https://www.fossgis.de>
- Overpass, servidores de reserva: <https://private.coffee> y <https://kumi.systems>
- Cloudflare: <https://www.cloudflare.com/privacypolicy/>
- Google (Gmail, Google Analytics en el sitio y Google Maps, si es tu aplicación de mapas): <https://policies.google.com/privacy>

No compartimos datos con anunciantes, intermediarios de datos ni redes sociales.

## 5. Transferencia internacional

Los servicios del apartado 4 usan servidores fuera de Brasil, principalmente en Europa y en Estados Unidos. Al usar las funciones que dependen de ellos, los datos indicados en el apartado 4 van a esos servidores.

## 6. Bases legales, en resumen (LGPD, art. 7)

| Uso | Base legal |
|---|---|
| Ubicación, cámara y notificaciones | Consentimiento (inciso I), revocable en los ajustes del celular |
| Inicio de sesión, ediciones, avisos, búsqueda de ciudad y exportación | Ejecución del servicio que pediste (inciso V) |
| Preferencias, cola de envíos y datos guardados en el celular | Interés legítimo (inciso IX) |
| Entrega del mapa de fondo | Ejecución del servicio que pediste (inciso V) |
| Clasificación | Interés legítimo, con datos hechos públicos por ti (inciso IX y § 4) |
| Correos de contacto | Atención a tu petición (inciso V) e interés legítimo (inciso IX) |
| Medición de visitas al sitio | Consentimiento (inciso I), revocable en Preferencias de cookies, en el pie del sitio |

## 7. Cuánto tiempo se guardan los datos

- **En el celular:** hasta que borres los datos de la aplicación o la desinstales. Cerrar sesión borra el token de acceso y los datos de la cuenta. La copia de seguridad de Android está desactivada para esta aplicación: los datos no van a la nube.
- **En OpenStreetMap:** las ediciones y los avisos quedan en el historial público, de forma permanente, bajo las reglas de ese proyecto.
- **Correos de contacto:** hasta 12 meses después del último contacto.
- **Medición de visitas al sitio:** los registros de cada visita quedan en Google Analytics durante 14 meses, vinculados a la cookie de medición del navegador. Ese plazo permite comparar un período con el mismo período del año anterior. Después, Google Analytics borra esos registros y conserva solo las cifras sumadas de los informes, como la cantidad de visitas y de veces que se vio cada página. Las cookies de medición duran hasta 2 años en tu navegador, o hasta que rechaces o las borres.

## 8. Tus derechos (LGPD, art. 18)

Puedes pedir, en cualquier momento:

- la confirmación de que tratamos datos tuyos;
- el acceso a esos datos;
- la corrección de datos incompletos, erróneos o desactualizados;
- la anonimización, el bloqueo o la eliminación de datos innecesarios o excesivos;
- la portabilidad de los datos;
- la eliminación de los datos tratados con tu consentimiento;
- la información sobre con quién compartimos datos;
- la información sobre la posibilidad de no dar consentimiento y qué ocurre en ese caso;
- la revocación del consentimiento;
- la oposición a un tratamiento hecho sin consentimiento.

También puedes reclamar ante la **Autoridad Nacional de Protección de Datos de Brasil (ANPD)**.

En la práctica:

- lo que está en tu celular lo controlas directamente: permisos en los ajustes del dispositivo, "Cerrar sesión" en la aplicación, con la opción de borrar también los datos del dispositivo, o la desinstalación;
- lo que tenemos son los correos que nos enviaste. Podemos mostrarlos, corregirlos o borrarlos;
- para los datos que están en OpenStreetMap o en los demás servicios del apartado 4.2, la petición debe hacerse a cada uno de ellos, que son los responsables de esos datos.

Peticiones a nosotros: **contato@relaxenabica.com.br**. Respondemos en un plazo de 15 días.

## 9. Edad mínima

La aplicación está **destinada a personas de 18 años o más** y no está dirigida a niños ni a adolescentes. **Los menores de 18 años no deben usar la aplicación.**

La aplicación no verifica la edad de quien la usa. Si sabemos que hemos recibido un correo de una persona menor de 18 años, borraremos el mensaje.

## 10. Seguridad

- La comunicación con los servicios se hace por conexión cifrada (HTTPS).
- El inicio de sesión usa el estándar OAuth 2.0 con PKCE.
- El token de acceso entregada por OpenStreetMap se guarda solo en tu dispositivo, en un área que otras aplicaciones no pueden leer.
- El código es abierto, con licencia GNU GPL versión 3. El código del sitio ya está en <https://github.com/willianlazaro/relaxe-na-bica>. El de la aplicación se publicará en la misma dirección en el lanzamiento, para que cualquier persona pueda auditarlo.

Ningún sistema es totalmente seguro. Si sabemos de un incidente que pueda causar un riesgo o daño relevante, avisaremos por los canales del proyecto y a la ANPD, cuando la ley lo exija.

## 11. Cambios en esta política

Si la política cambia, la nueva versión se publicará en esta misma página, con la fecha actualizada. Los cambios importantes se avisarán en las notas de actualización de la aplicación.

## 12. Contacto

Dudas, peticiones y reclamaciones sobre esta política: **contato@relaxenabica.com.br**
