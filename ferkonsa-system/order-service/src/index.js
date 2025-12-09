const express = require('express');
const cors = require('cors');
const app = express();
const pedidoRoutes = require('./routes/pedido.routes');
const asignacionRoutes = require('./routes/asignacion.routes');

app.use(cors());
app.use(express.json());

app.use('/api/pedidos', pedidoRoutes);
app.use('/api/asignaciones', asignacionRoutes);

app.listen(3004, () => {
  console.log('order-service corriendo en puerto 3004');
});