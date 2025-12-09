/*const express = require("express");
const cors = require("cors");
const app = express();

const pedidoRoutes = require("./routes/pedido.routes");
const choferRoutes = require("./routes/chofer.routes");             // Chofer logueado
const choferAdminRoutes = require("./routes/chofer.admin.routes");  // Admin gestiona choferes
const vehiculoRoutes = require("./routes/vehiculo.routes");

app.use(cors());
app.use(express.json());

// 🔒 Rutas protegidas para chofer logueado
app.use("/api/chofer", choferRoutes);

// 🛠️ Rutas de administración (panel admin)
app.use("/api/choferes", choferAdminRoutes);
app.use("/api/vehiculos", vehiculoRoutes);
app.use("/api/pedidos", pedidoRoutes);

app.use(cors());
app.use(express.json());
// Rutas de choferes
app.use("/api/choferes", require("./routes/chofer.routes"));
// Rutas de vehículos
app.use("/api/vehiculos", require("./routes/vehiculo.routes")); 
const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Logistics service corriendo en el puerto ${PORT}`);
});*/

const express = require("express");
const cors = require("cors");
const app = express();

const pedidoRoutes = require("./routes/pedido.routes");
const choferRoutes = require("./routes/chofer.routes");      // Chofer logueado
const choferAdminRoutes = require("./routes/chofer.admin.routes"); // Admin gestiona choferes
const vehiculoRoutes = require("./routes/vehiculo.routes");

app.use(cors());
app.use(express.json());

// 🧍‍♂️ Rutas protegidas para chofer logueado
app.use("/api/chofer", choferRoutes);

// 🧑‍💼 Rutas de administración (panel admin)
app.use("/api/choferes", choferAdminRoutes);
app.use("/api/vehiculos", vehiculoRoutes);
app.use("/api/pedidos", pedidoRoutes);

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Logistics service corriendo en el puerto ${PORT}`);
});
