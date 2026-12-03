// src/components/Norma.jsx
import { Icons } from '../utils/icons';
import { RUTA_BASE } from '../services/sgcApi';
import { RepositorioArchivos } from './RepositorioArchivos';

export const Norma = () => (
  <RepositorioArchivos
    endpoint={`${RUTA_BASE}/norma`}
    eyebrow="Sistema de Gestión de Calidad"
    titulo="Documentación de la Norma"
    searchPlaceholder="Buscar documento o cláusula..."
    loadingText="Cargando documentación de la Norma..."
    errorText="No se pudieron cargar los documentos de la Norma."
    emptyText="No se encontraron documentos en el directorio de Norma."
    Icono={Icons.ShieldCheck}
  />
);

export default Norma;
