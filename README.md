# LA FAMILIA · Tienda online y panel administrativo

## Estado actual
El código fuente y la configuración de Cloudflare están en este repositorio. La sintaxis JavaScript se valida mediante GitHub Actions. **El despliegue y las pruebas de integración todavía están pendientes**: no considerar la tienda lista para recibir pedidos reales hasta verificar la URL pública, la base D1 y el panel.

## Componentes
- Tienda pública: `/`
- Panel privado: `/admin.html`
- API: Cloudflare Worker en `src/worker.js`
- Base de datos: Cloudflare D1 (`la-familia-db`)
- Migración: `migrations/0001_init.sql`

## Configuración de despliegue
El archivo `wrangler.toml` ya contiene el identificador D1 configurado para este proyecto. No lo reemplaces por otro ID.

Para que el workflow de GitHub Actions pueda migrar D1 y desplegar, agregar estos cuatro valores en **GitHub → Settings → Secrets and variables → Actions → New repository secret**:
- `CLOUDFLARE_API_TOKEN`: token de API de Cloudflare con permisos mínimos necesarios para editar Workers y D1 en esta cuenta.
- `CLOUDFLARE_ACCOUNT_ID`: identificador de la cuenta Cloudflare.
- `ADMIN_PASSWORD`: contraseña larga y única para el panel.
- `SESSION_SECRET`: secreto aleatorio largo y distinto de la contraseña.

No pegar esos valores en issues, commits, archivos del repositorio ni conversaciones. El workflow comprueba que estén configurados antes de ejecutar las migraciones.

## Uso del panel
- Productos: alta y edición de catálogo, precio, stock, umbral de alerta, imagen HTTPS y publicación.
- Inventario: registrar venta presencial, reposición o ajuste.
- Pedidos: verificar que el dinero esté acreditado en la cuenta antes de marcar “Pago verificado”; luego avanzar a “Listo para retirar” y “Entregado”.
- Configuración: WhatsApp, alias de transferencia y horarios de retiro.

## Reglas operativas
- Un mensaje de WhatsApp o una captura de transferencia no confirman que el dinero esté acreditado. El comerciante debe verificar el ingreso en su cuenta.
- Al crear un pedido se reserva stock; al confirmar el pago se descuenta del stock físico y se registra el movimiento.
- La cancelación de un pedido pendiente libera la reserva.
- La venta presencial debe registrarse en el panel para mantener el inventario actualizado.
- El panel no administra el negocio por el comerciante: el comercio gestiona catálogo, movimientos, pagos y preparación de pedidos.

## Pendiente antes de producción
1. Configurar los cuatro secretos del repositorio.
2. Ejecutar y verificar el workflow de despliegue.
3. Confirmar que la migración está aplicada a la base D1 vinculada y comprobar sus tablas.
4. Verificar `/api/health`, la tienda, el inicio de sesión, altas/edición de productos, reservas, pago, cancelación y movimientos de stock.
5. Completar WhatsApp, alias y horarios desde el panel.
6. No recibir pedidos reales hasta terminar esas pruebas.
