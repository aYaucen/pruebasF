import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [contraseña, setContraseña] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, contraseña }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Error al iniciar sesión");
      localStorage.setItem("token", data.token);
      localStorage.setItem("usuario", JSON.stringify(data.usuario));
      localStorage.setItem("rol", data.usuario.id_rol);
      if (data.usuario.rol.toLowerCase() === "chofer" && data.usuario.id_chofer) {
        localStorage.setItem("id_chofer", data.usuario.id_chofer);
      }
      if (data.usuario.id_rol === 1) navigate("/admin");
      else if (data.usuario.id_rol === 2) navigate("/chofer");
      else navigate("/");
    } catch (err) {
      setError(err.message || "Error desconocido");
    }
  };

  return (
    <div className="bg-ferreteria relative min-h-screen flex items-center justify-center">
      <div className="bg-overlay"></div>
      <div className="card-centered w-full max-w-md">
        <img src="/ferreteria-santillan.jpg" alt="Ferretería Santillán" className="w-32 mb-4 rounded-xl shadow" />
        <h2 className="text-2xl font-bold mb-6 text-center text-[#ff0400]">Bienvenido de nuevo</h2>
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
          <div>
            <label className="block mb-1 text-gray-600">Contraseña</label>
            <input
              type="password"
              value={contraseña}
              onChange={(e) => setContraseña(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ff0400]"
              required
            />
          </div>
          <button type="submit" className="w-full bg-[#ff0400] text-white py-2 rounded-lg hover:bg-red-600 transition-colors">
            Iniciar sesión
          </button>
          <p className="text-sm text-center mt-4">
            ¿No tienes cuenta?{" "}
            <span onClick={() => navigate("/registro")} className="text-[#ff0400] cursor-pointer underline hover:text-red-700">
              Regístrate
            </span>
          </p>
          <p className="text-sm text-center mt-2">
            <span onClick={() => navigate("/recuperar")} className="text-[#ff0400] cursor-pointer underline hover:text-red-700">
              ¿Olvidaste tu contraseña?
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}



