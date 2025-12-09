const express = require('express');
const cors = require('cors');
const app = express();
const reporteRoutes = require('./routes/reporte.rutes');

app.use(cors());
app.use(express.json());

// Ruta base para reportes
app.use('/api/reportes', reporteRoutes);

const PORT = 3005;
app.listen(PORT, () => {
  console.log(`report-service corriendo en puerto ${PORT}`);
});
