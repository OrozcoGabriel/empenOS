import { useEffect, useState } from "react";
import { buildApiUrl } from '../config/api';
import "./ListaClientes.css";
import AgregarCliente from "./AgregarCliente";
import VerCliente from "./VerCliente";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

const ListaClientes = ({ empresa }) => {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clienteEditar, setClienteEditar] = useState(null);
  const [clienteVer, setClienteVer] = useState(null);
  const [busqueda, setBusqueda] = useState(""); // Nuevo estado para la búsqueda

  useEffect(() => {
    const fetchClientes = async () => {
      setLoading(true);
      const res = await fetch(
        buildApiUrl(`/api/clientes/empresa/${empresa.id}`)
      );
      const data = await res.json();
      setClientes(data);
      setLoading(false);
    };
    if (empresa?.id) fetchClientes();
  }, [empresa]);

  const handleVer = (cliente) => {
    setClienteVer(cliente);
  };

  const handleEditar = (cliente) => {
    setClienteEditar(cliente);
  };

  const handleFinishEdit = async () => {
    setClienteEditar(null);
    setLoading(true);
    const res = await fetch(
      buildApiUrl(`/api/clientes/empresa/${empresa.id}`)
    );
    const data = await res.json();
    setClientes(data);
    setLoading(false);
  };

  const handleEliminar = async (cliente) => {
    if (window.confirm(`¿Seguro que deseas eliminar a ${cliente.nombres} ${cliente.apellidoPaterno}?`)) {
      const res = await fetch(
        buildApiUrl(`/api/clientes/${cliente.id}`),
        {
          method: "DELETE",
        }
      );
      const result = await res.json();
      if (result.ok) {
        const res = await fetch(
          buildApiUrl(`/api/clientes/empresa/${empresa.id}`)
        );
        const data = await res.json();
        setClientes(data);
        setLoading(false);
      } else {
        alert("Error al eliminar: " + result.error);
      }
    }
  };

  // Filtrado de clientes según la búsqueda
  const clientesFiltrados = clientes.filter((cliente) => {
    const texto = `${cliente.nombres} ${cliente.apellidoPaterno} ${cliente.apellidoMaterno} ${cliente.telPrincipal} ${cliente.calle} ${cliente.numero} ${cliente.colonia}`.toLowerCase();
    return texto.includes(busqueda.toLowerCase());
  });

  // Función para exportar clientes a CSV
  const exportarCSV = () => {
    if (clientesFiltrados.length === 0) return;
    const encabezados = [
      "Nombre(s)",
      "Apellido Paterno",
      "Apellido Materno",
      "Teléfono",
      "Calle",
      "Número",
      "Colonia",
      "CP",
      "Ciudad",
      "Estado",
      "Correo"
    ];
    const filas = clientesFiltrados.map(c =>
      [
        c.nombres,
        c.apellidoPaterno,
        c.apellidoMaterno,
        c.telPrincipal,
        c.calle,
        c.numero,
        c.colonia,
        c.cp,
        c.ciudad,
        c.estado,
        c.correo
      ].map(val => `"${(val ?? "").toString().replace(/"/g, '""')}"`).join(",")
    );
    const csv = [encabezados.join(","), ...filas].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clientes.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando clientes...</span>
        </div>
      </div>
    );
  if (clientes.length === 0)
    return (
      <div className="alert alert-info text-center my-4">No hay clientes registrados.</div>
    );

  if (clienteEditar) {
    return (
      <AgregarCliente
        empresa={empresa}
        clienteEditar={clienteEditar}
        onFinish={handleFinishEdit}
      />
    );
  }

  if (clienteVer) {
    return (
      <VerCliente
        cliente={clienteVer}
        onFinish={() => setClienteVer(null)}
      />
    );
  }

  return (
    <div className="container my-4">
      <div className="card shadow-sm">
        <div className="card-body">
          <h2 className="card-title mb-4">Clientes registrados</h2>
          <div className="row mb-3 align-items-center">
            <div className="col-md-6 mb-2 mb-md-0">
              <input
                type="text"
                placeholder="Buscar cliente..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                className="form-control"
                style={{ maxWidth: 400 }}
              />
            </div>
            <div className="col-md-6 text-md-end">
              <button onClick={exportarCSV} className="btn btn-outline-secondary">
                <i className="bi bi-file-earmark-spreadsheet me-2"></i>Exportar CSV
              </button>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table table-striped table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Nombre</th>
                  <th>Teléfono</th>
                  <th>Calle y Número</th>
                  <th>Colonia</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clientesFiltrados.map((cliente) => (
                  <tr key={cliente.id}>
                    <td>
                      <span className="fw-semibold">
                        {cliente.nombres} {cliente.apellidoPaterno} {cliente.apellidoMaterno}
                      </span>
                    </td>
                    <td>{cliente.telPrincipal}</td>
                    <td>{cliente.calle} {cliente.numero}</td>
                    <td>{cliente.colonia}</td>
                    <td>
                      <button className="btn btn-sm btn-primary me-1" onClick={() => handleVer(cliente)}>
                        <i className="bi bi-eye"></i> Ver
                      </button>
                      <button className="btn btn-sm btn-success me-1" onClick={() => handleEditar(cliente)}>
                        <i className="bi bi-pencil"></i> Editar
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleEliminar(cliente)}>
                        <i className="bi bi-trash"></i> Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListaClientes;
