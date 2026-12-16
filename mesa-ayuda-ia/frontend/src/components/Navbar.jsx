import { useEffect, useState } from "react";
import { ChevronDown, Moon, Sun } from "lucide-react";
import { useLocation } from "react-router-dom";
import { applyTheme, getTheme } from "../services/theme";
import renafipseLogoMayor from "../assets/renafipse_logo_mayor.png";

export default function Navbar() {
  const { pathname } = useLocation();
  const pageTitles = {
    "/": "Dashboard",
    "/dashboard": "Dashboard",
    "/tickets": "Gestión de tickets",
    "/prototipo": "Gestión de tickets",
    "/base-conocimientos": "Base de conocimientos",
    "/usuarios": "Usuarios",
    "/reportes": "Reportes",
    "/configuracion": "Configuración",
  };
  const title = pageTitles[pathname] || "Dashboard";
  const [theme, setTheme] = useState(getTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const themeLabel = theme === "dark" ? "Modo claro" : "Modo oscuro";

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <img className="topbar-logo" src={renafipseLogoMayor} alt="Logotipo de RENAFIPSE" />
        <div className="topbar-title">
          <span className="eyebrow">ESPACIO DE TRABAJO</span>
          <h1>{title}</h1>
        </div>
      </div>
      <div className="topbar-actions">
        <button
          type="button"
          className="theme-toggle"
          title={themeLabel}
          aria-label={themeLabel}
          aria-pressed={theme === "dark"}
          onClick={() => setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          <span>{themeLabel}</span>
        </button>
        <div className="user-profile">
          <div className="avatar">AD</div>
          <div className="user-details"><strong>Administrador</strong><span>Administrador</span></div>
          <ChevronDown size={16} className="profile-chevron" />
        </div>
      </div>
    </header>
  );
}
