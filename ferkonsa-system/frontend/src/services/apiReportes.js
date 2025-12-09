import axios from "axios";

const API = "http://localhost:3005/api/reportes";

export const obtenerDashboard = () =>
  axios.get(`${API}/dashboard`).then((res) => res.data);

