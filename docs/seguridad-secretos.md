# Manejo de datos sensibles y secretos

## Regla principal

El repo no debe contener secretos reales. Si una variable permite conectarse a base de datos, proveedor de auth, storage, servicios cloud o herramientas de observabilidad, no se commitea con valores reales.

## Archivos esperados

- `.env.example`: se commitea. Contiene nombres de variables y valores falsos o placeholders.
- `.env.local`: no se commitea. Lo usa cada developer en su maquina.
- `.env.production`: no se commitea. En produccion los secretos deben venir del gestor de secretos de la plataforma.

## Que datos son sensibles

- Passwords de base de datos.
- API keys.
- Client secrets de Auth0, Clerk, Cognito u otro proveedor.
- Tokens de GitHub o servicios cloud.
- Llaves de S3.
- Llaves de cifrado.
- Datos reales de clientes.
- Dumps de base de datos.
- Logs con informacion personal o comercial.

## Como se manejan en desarrollo

1. El developer copia `.env.example` a `.env.local`.
2. Rellena valores locales o credenciales de sandbox.
3. Nunca sube `.env.local`.
4. Si necesita compartir un secreto, usa un gestor seguro, no chat ni Git.

## Como se manejan en produccion

Los secretos deben vivir en un secret manager:

- AWS Secrets Manager o SSM Parameter Store.
- Doppler.
- 1Password Secrets Automation.
- Vault.
- Variables secretas del proveedor de deploy, si el proyecto es pequeno.

La aplicacion lee secretos desde variables de entorno inyectadas por la plataforma.

## Reglas para Codex

Codex no debe:

1. Crear secretos reales.
2. Inventar credenciales.
3. Imprimir secretos en logs.
4. Commmittear `.env.local`, `.env.production`, dumps o tokens.
5. Modificar permisos cloud sin aprobacion humana.
6. Pegar secretos en documentacion.

Codex si puede:

1. Crear o actualizar `.env.example`.
2. Validar que faltan variables requeridas.
3. Agregar documentacion de configuracion.
4. Crear loaders que fallen rapido si falta una variable critica.

## Variables recomendadas

Ver `.env.example` para la lista base. En una implementacion real, el backend deberia validar estas variables al arrancar y fallar con un error claro si falta alguna obligatoria.
