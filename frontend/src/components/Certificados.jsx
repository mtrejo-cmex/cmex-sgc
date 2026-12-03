// src/components/Certificados.jsx
import { Icons } from '../utils/icons';
import { RUTA_BASE } from '../services/sgcApi';
import { RepositorioArchivos } from './RepositorioArchivos';

export const Certificados = () => (
  <RepositorioArchivos
    endpoint={`${RUTA_BASE}/certificados`}
    eyebrow="Acreditaciones y Normatividad ISO"
    titulo="Certificados Corporativos"
    searchPlaceholder="Buscar certificado (ej. ISO 9001, 14001)..."
    loadingText="Cargando certificados corporativos..."
    errorText="No se pudieron cargar los certificados desde el servidor."
    emptyText="No se encontraron certificados en el repositorio."
    Icono={Icons.Award}
    siempreMostrarVisualizar
    badgeFijo="VIGENTE"
  />
);

export default Certificados;
