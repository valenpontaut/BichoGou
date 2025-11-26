# Scripts de actualizacion de data de usuarios

Scripts de Node.js para actualizar info de los usuarios existentes segun nuevos cambios

## Dependencias
tsx: Ejecutor de TypeScript para Node.js
``` bash
npm install -D tsx
```
luego se puede desinstalar con:
``` bash
npm uninstall -D tsx
```

## Scripts disponibles

- Actualizacion de notificaciones default
- Actualizacion de preferencias default

``` bash
npx tsx scripts/user-data-update/user-notification-settings.ts
```

``` bash
npx tsx scripts/user-data-update/user-preferences-reset.ts
```

``` bash
npx tsx scripts/user-data-update/user-hostRole-reset.ts
```