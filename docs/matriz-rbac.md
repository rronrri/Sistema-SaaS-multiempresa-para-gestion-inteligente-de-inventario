# Matriz RBAC

RBAC significa control de acceso basado en roles. En esta app el rol no se elige desde la pantalla: viene del login y de la membresia del usuario dentro del tenant activo.

| Capacidad | OWNER | ADMIN | MANAGER | OPERATOR | VIEWER |
| --- | --- | --- | --- | --- | --- |
| Crear nuevas empresas | Si | No | No | No | No |
| Administrar usuarios y roles | No | Si | No | No | No |
| Crear productos | Si | Si | Si | No | No |
| Ver inventario | Si | Si | Si | Si | Si |
| Crear movimientos de stock | Si | Si | Si | Si | No |
| Ver auditoria | Si | Si | No | No | No |
| Ver panel Admin | No | Si | No | No | No |

## Separacion entre OWNER y ADMIN

- `OWNER`: representa al duenio de cuenta o sponsor del tenant. Puede crear nuevas empresas y operar inventario, pero no abre el panel Admin.
- `ADMIN`: administra usuarios y roles dentro de la empresa activa. Es el unico rol que ve la pestania `Admin`.
- `MANAGER`: gestiona catalogo e inventario, sin usuarios.
- `OPERATOR`: registra movimientos de stock, sin catalogo ni usuarios.
- `VIEWER`: consulta informacion sin modificar datos.

El backend debe validar estas reglas. El frontend solo oculta pantallas y botones para que la experiencia sea clara.

El panel `Admin` puede crear usuarios con roles `ADMIN`, `MANAGER`, `OPERATOR` y `VIEWER`. No puede crear `OWNER`; ese rol se asigna automaticamente cuando se crea una nueva empresa.
