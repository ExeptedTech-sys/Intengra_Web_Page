# Vincular ambulanciasmedicalmarc.lat de GoDaddy con GitHub Pages

Esta guía usa el dominio configurado en el proyecto: **ambulanciasmedicalmarc.lat**.

## A. Publica primero el repositorio

1. Crea un repositorio en GitHub llamado `medical-marc`.
2. Sube el contenido del ZIP directamente a la raíz del repositorio. Asegúrate de que `index.html`, `CNAME` y la carpeta `assets` queden en la raíz.
3. Abre **Settings → Pages**.
4. En **Build and deployment**, elige **Deploy from a branch**.
5. En Branch selecciona `main` y `/ (root)`; pulsa **Save**.
6. Espera a que GitHub Pages publique el sitio.

## B. Agrega el dominio en GitHub

1. En el repositorio, abre **Settings → Pages**.
2. En **Custom domain**, escribe exactamente:
   `ambulanciasmedicalmarc.lat`
3. Pulsa **Save**.
4. Deja abierta esta sección para comprobar cuando GitHub detecte los DNS.
5. Si GitHub ofrece **Verify domain** en la configuración de tu cuenta, verifica el dominio con el registro TXT que te indique antes de terminar la configuración. Es una medida recomendada para proteger el dominio frente a apropiaciones no autorizadas.

El archivo `CNAME` ya está incluido en la raíz del ZIP para asociar el dominio personalizado al sitio publicado desde `main`.

## C. Configura los registros DNS en GoDaddy

1. Inicia sesión en GoDaddy.
2. Entra a **Mis productos → Dominios**.
3. Selecciona `ambulanciasmedicalmarc.lat`.
4. Abre **DNS → Administrar DNS** (el nombre puede variar ligeramente).
5. Revisa los registros existentes. Elimina o edita registros `A`/`AAAA` que apunten a un hosting anterior o a una página de estacionamiento para el host `@`. No borres registros MX de correo ni TXT que uses para otros servicios.
6. Crea los siguientes registros **A** para el dominio raíz:

| Tipo | Nombre / Host | Valor / Apunta a | TTL |
|---|---|---|---|
| A | @ | 185.199.108.153 | 1 hora |
| A | @ | 185.199.109.153 | 1 hora |
| A | @ | 185.199.110.153 | 1 hora |
| A | @ | 185.199.111.153 | 1 hora |

7. Para que también funcione `www.ambulanciasmedicalmarc.lat`, agrega este registro **CNAME**:

| Tipo | Nombre / Host | Valor / Apunta a | TTL |
|---|---|---|---|
| CNAME | www | TU-USUARIO.github.io | 1 hora |

Sustituye `TU-USUARIO` por tu nombre real de usuario de GitHub. No escribas `https://`, no agregues una ruta ni una diagonal final.

8. Guarda los cambios.

### Registros IPv6 (opcional, recomendado por GitHub)

Si GoDaddy permite registros AAAA y no tienes otros servicios usando ese host, puedes añadir:

| Tipo | Host | Valor |
|---|---|---|
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |

No dejes registros AAAA antiguos que apunten a un servidor distinto.

## D. Comprueba el dominio y activa HTTPS

1. Espera a que se propaguen los DNS. GitHub indica que los cambios pueden tardar hasta 24 horas; en ocasiones se reflejan antes.
2. Regresa a **GitHub → Settings → Pages**.
3. Espera a que desaparezca el aviso de DNS y GitHub valide el dominio.
4. Cuando el certificado TLS esté disponible, activa **Enforce HTTPS**.
5. Prueba en navegador:
   - `https://ambulanciasmedicalmarc.lat`
   - `https://www.ambulanciasmedicalmarc.lat` (si agregaste el CNAME www)

Si GitHub no valida:
- Revisa que los cuatro registros A de `@` estén escritos sin espacios.
- Revisa que el CNAME `www` apunte al usuario correcto.
- Elimina registros A/AAAA contradictorios para `@` o `www`.
- Comprueba que Settings → Pages siga configurado con `main` y `/ (root)`.
- Espera a que el DNS se propague y vuelve a intentar.

## E. Comprueba los DNS desde Windows (opcional)

Abre PowerShell y ejecuta:

```powershell
Resolve-DnsName ambulanciasmedicalmarc.lat -Type A
Resolve-DnsName ambulanciasmedicalmarc.lat -Type AAAA
Resolve-DnsName www.ambulanciasmedicalmarc.lat -Type CNAME
```

Los resultados del dominio raíz deben mostrar las direcciones IPv4 de GitHub Pages indicadas arriba. El subdominio `www` debe apuntar al host `TU-USUARIO.github.io`.

## F. Conecta Google Search Console

1. Abre Google Search Console.
2. Añade una propiedad de tipo **Dominio**: `ambulanciasmedicalmarc.lat`.
3. Google te entregará un registro TXT.
4. En GoDaddy agrega ese TXT en el host `@`, con el valor exacto que te dio Google.
5. Regresa a Search Console y pulsa **Verificar**.
6. En Search Console abre **Sitemaps** y envía:
   `https://ambulanciasmedicalmarc.lat/sitemap.xml`
7. Usa **Inspección de URL** para solicitar indexación de la página principal y de cada landing page.

## G. Antes de invertir en Google Ads

- Completa y valida el aviso de privacidad.
- Confirma municipios y servicios que Medical Marc atiende realmente.
- Configura el ID y etiquetas reales de Google Ads en `assets/js/config.js`.
- Prueba una llamada y los dos enlaces de WhatsApp desde Android y iPhone.
- Comprueba la medición con Tag Assistant. Un clic en WhatsApp no confirma que el mensaje se envió ni que se generó una venta.

**No se puede garantizar el primer lugar de Google.** La configuración técnica permite rastreo e indexación; el posicionamiento dependerá de la calidad del contenido, relevancia local, reputación, enlaces, competencia y experiencia de los usuarios.


Fuentes oficiales: [GitHub Pages: administrar un dominio personalizado](https://docs.github.com/es/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [GoDaddy: administrar registros DNS](https://www.godaddy.com/en/help/manage-dns-records-680).
