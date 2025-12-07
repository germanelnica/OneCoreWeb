# OneCore Web Client

Cliente web para la API de OneCore construido con Next.js, TypeScript, React y Tailwind CSS.

## Configuración

### Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
NEXT_PUBLIC_API_URL=http://localhost:57889/api
```

O si prefieres usar HTTPS:

```env
NEXT_PUBLIC_API_URL=https://localhost:57888/api
```

**Nota importante:** 
- El puerto **57888** es para **HTTPS**
- El puerto **57889** es para **HTTP**
- No uses `https://` con el puerto 57889 ni `http://` con el puerto 57888
- Si usas HTTPS con certificados autofirmados, el navegador puede bloquear las peticiones. Para desarrollo, se recomienda usar HTTP en el puerto 57889.

### Instalación

```bash
npm install
```

### Ejecutar en Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## Solución de Problemas

### ERR_EMPTY_RESPONSE

Este error generalmente indica que:

1. **La API no está ejecutándose**: Asegúrate de que la API de OneCore esté corriendo
2. **Puerto incorrecto**: Verifica que uses el puerto correcto (57888 para HTTPS, 57889 para HTTP)
3. **Protocolo incorrecto**: Si la API está en HTTP pero intentas HTTPS (o viceversa), cambiará el protocolo en `.env.local`

### Problemas con HTTPS

Si usas HTTPS y obtienes errores de certificado:

- Usa HTTP en desarrollo: `http://localhost:57889/api` (nota: HTTP, no HTTPS)
- O acepta el certificado autofirmado en el navegador visitando primero `https://localhost:57888` y aceptando la excepción de seguridad

## Estructura del Proyecto

- `/app` - Páginas de Next.js (App Router)
- `/components` - Componentes reutilizables
- `/contexts` - Contextos de React (Auth)
- `/lib` - Utilidades y cliente API
