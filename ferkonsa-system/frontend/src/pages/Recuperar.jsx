import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Recuperar() {
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");
    try {
      const response = await fetch("http://localhost:3000/api/auth/recuperar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Error al recuperar contraseña");
      setMensaje("Revisa tu correo para restablecer la contraseña.");
    } catch (err) {
      setError(err.message || "Error desconocido");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="card-centered w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-center text-[#ff0400]">Recuperar Contraseña</h2>
        {mensaje && <p className="text-green-600 mb-4 text-sm text-center">{mensaje}</p>}
        {error && <p className="text-red-500 mb-4 text-sm text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4 w-full">
          <div>
            <label className="block mb-1 text-gray-600">Correo</label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ff0400]"
              required
            />
          </div>
          <button type="submit" className="w-full bg-[#ff0400] text-white py-2 rounded-lg hover:bg-red-600 transition-colors">
            Recuperar
          </button>
          <p className="text-sm text-center mt-4">
            ¿Ya tienes cuenta?{" "}
            <span onClick={() => navigate("/login")} className="text-[#ff0400] cursor-pointer underline hover:text-red-700">
              Inicia sesión
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}
