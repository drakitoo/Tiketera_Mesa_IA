import { CloudOff } from "lucide-react";

export default function DataSourceNotice({ source, message = "Mostrando datos guardados en este navegador. El servicio institucional no responde o devolvió un error." }) {
  if (source !== "local") return null;
  return (
    <div className="data-source-notice" role="status">
      <CloudOff size={17} />
      <span>{message}</span>
    </div>
  );
}
