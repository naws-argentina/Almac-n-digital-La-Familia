# LA FAMILIA · Tienda online y panel administrativo

## Estado
Estructura inicial de tienda y panel administrativo. **Todavía no está desplegada ni lista para recibir pedidos reales.** Requiere crear y vincular D1, configurar secretos, aplicar migraciones y probar en Cloudflare.

## Componentes
- Tienda pública: `/`
- Panel privado: `/admin.html`
- API: Cloudflare Worker en `src/worker.js`
- Base de datos: Cloudflare D1
- Migración inicial: `migrations/0001_init.sql`

## Requisitos antes de desplegar
1. Crear una base D1 llamada `la-familia-db` en la cuenta Cloudflare.
2. Reemplazar `REEMPLAZAR_CON_ID_DE_D1` en `wrangler.toml` por el ID real de esa base.
3. Configurar secretos de Worker: `ADMIN_PASSWORD` (contraseña larga y única para el panel) y `SESSION_SECRET` (secreto aleatorio largo, distinto de la contraseña).
4. Aplicar la migración D1 con Wrangler.
5. Desplegar el Worker y verificar `/api/health`, `/admin.html`, inicio de sesión, altas de productos y aparición en la tienda.
6. Completar en el panel el WhatsApp, alias de transferencia y horarios antes de habilitar pedidos.

No guardar contraseñas ni secretos en el repositorio. Configurarlos como secretos del Worker.

## Uso del panel
- Productos: alta y edición de catálogo, precio, stock, umbral de alerta, imagen HTTPS y publicación.
- Inventario: registrar venta presencial, reposición o ajuste.
- Pedidos: verificar la acreditación bancaria antes de marcar “Pago verificado”; luego avanzar a “Listo para retirar” y “Entregado”.
- Configuración: WhatsApp, alias y horarios.

## Reglas operativas
- Un mensaje de WhatsApp o una captura de transferencia no confirman que el dinero esté acreditado. El comerciante debe verificar el ingreso en su cuenta.
- La confirmación de pago descuenta las unidades reservadas del stock físico.
- La cancelación de pedidos pendientes libera la reserva.
- La venta presencial debe registrarse en el panel para mantener el inventario actualizado.
- El panel no administra el negocio por el comerciante: el comercio gestiona catálogo, movimientos, pagos y preparación de pedidos.

## Pendiente de verificación
No hay una base D1 vinculada ni un despliegue comprobado en este repositorio. Hasta realizar las pruebas de integración en Cloudflare, no usar con clientes reales.
