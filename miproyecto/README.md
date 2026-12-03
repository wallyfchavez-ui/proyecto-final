# MediCare XP

Panel web demostrativo para la gestión de citas y servicios de un centro médico. Está construido con Angular standalone y presenta los módulos definidos en la guía del Grupo 04.

## Requisitos

- Node.js compatible con Angular 22
- npm

## Iniciar el proyecto

```powershell
npm install
npm start
```

Abre `http://localhost:4200/` en el navegador. Para generar la versión de producción:

```powershell
npm run build
```

## Módulos incluidos

- **Dashboard:** indicadores, agenda próxima, actividad reciente y citas por especialidad.
- **Citas médicas:** búsqueda, filtros por estado, creación, cancelación y eliminación de citas.
- **Historial clínico:** registros ilustrativos con diagnósticos y códigos CIE-10 que se pueden agregar y eliminar.
- **Laboratorio:** órdenes de análisis que se pueden agregar y eliminar.
- **Farmacia:** inventario, alertas de stock, reposición y administración de medicamentos.
- **Reportes:** indicadores, ocupación y gráficos por especialidad.
- **Usuarios:** muestra de roles de acceso con opciones para agregar y eliminar perfiles de demostración.

Los formularios y acciones actualizan el estado en memoria durante la sesión. Las eliminaciones solicitan confirmación. Los datos son ficticios y se reinician al recargar la página.

## Alcance y seguridad

Esta entrega es un **prototipo frontend**: no hay backend, inicio de sesión, autorización real ni persistencia. Los guards de Angular y los datos de demostración no sustituyen controles de seguridad del servidor. Antes de usar datos personales o clínicos, conectar una API con autenticación y autorización por rol, auditoría, cifrado, validación del lado del servidor y cumplimiento de la normativa aplicable.

La tipografía personalizada requiere conexión a internet; si no está disponible, se utilizan fuentes del sistema.
