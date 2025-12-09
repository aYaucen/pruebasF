import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function Restablecer() {
  const [contraseña, setContraseña] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const { token } = useParams();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");
    try {
      const response = await fetch(`http://localhost:3000/api/auth/restablecer/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contraseña }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Error al restablecer contraseña");
      setMensaje("Contraseña restablecida correctamente.");
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      setError(err.message || "Error desconocido");
    }
  };

  return (
    <div className="bg-ferreteria relative min-h-screen flex items-center justify-center">
      <div className="bg-overlay"></div>
      <div className="card-centered w-full max-w-md">
        <img src="/logo_Santillan.jpg" alt="Logo Santillán" className="w-32 mb-4 rounded-xl shadow" />
        <h2 className="text-2xl font-bold mb-4 text-center text-[#ff0400]">Restablecer Contraseña</h2>
        {mensaje && <p className="text-green-600 mb-4 text-sm text-center">{mensaje}</p>}
        {error && <p className="text-red-500 mb-4 text-sm text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4 w-full">
          <div>
            <label className="block mb-1 text-gray-600">Nueva Contraseña</label>
            <input
              type="password"
              value={contraseña}
              onChange={(e) => setContraseña(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ff0400]"
              required
            />
          </div>
          <button type="submit" className="w-full bg-[#ff0400] text-white py-2 rounded-lg hover:bg-red-600 transition-colors">
            Restablecer
          </button>
        </form>
      </div>
    </div>
  );
}
