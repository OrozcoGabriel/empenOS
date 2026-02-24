import React, { useEffect, useState } from "react";
import { buildApiUrl } from '../config/api';
import "./Plazos.css";

const initialForm = {
  nombre: "",
  iva: "",
  interes: "",
  diasPlazo: "",
  diasComer: "",
  valorComercial: "",
  almacenamientoPorc: "",
  almacenamiento$: "",
  almacenamientoIva: "",
  moraPorc: "",
  mora$: "",
  cat: "",
  cmt: "",
  cdt: "",
  tia: "",
};

function Plazos({ empresa }) {
  const [plazos, setPlazos] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);

  // Usa el id de la empresa para la URL
  const API_URL =  buildApiUrl(`/api/plazos/${empresa?.id ?? 1}`);

  useEffect(() => {
    if (empresa?.id) fetchPlazos();
    // eslint-disable-next-line
  }, [empresa]);

  const fetchPlazos = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setPlazos(data);
    } catch (error) {
      alert("Error al cargar plazos");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await fetch(buildApiUrl(`/api/plazos/${editId}`), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
      } else {
        await fetch(buildApiUrl('/api/plazos'), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, id_empresa: empresa.id }),
        });
      }
      setForm(initialForm);
      setEditId(null);
      fetchPlazos();
    } catch (error) {
      alert("Error al guardar plazo");
    }
  };

  const handleEdit = (plazo) => {
    setForm({
      ...plazo,
      almacenamiento$: plazo.almacenamiento$,
      mora$: plazo.mora$,
    });
    setEditId(plazo.id);
  };

  return (
    <div className="plazos-container">
      <h2 className="plazos-titulo">Plazos</h2>
      <div className="plazos-table-scroll">
        <table className="tabla-plazos table table-bordered table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>Nombre</th>
              <th>IVA %</th>
              <th>Interés %</th>
              <th>Días de plazo</th>
              <th>Días de comer</th>
              <th>Valor comercial</th>
              <th>Almacenamiento %</th>
              <th>Almacenamiento $</th>
              <th>Almacenamiento IVA %</th>
              <th>Mora %</th>
              <th>Mora $</th>
              <th>CAT</th>
              <th>CMT</th>
              <th>CDT</th>
              <th>TIA</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {plazos.map((plazo) => (
              editId === (plazo._id || plazo.id) ? (
                <tr key={plazo._id || plazo.id}>
                  <td>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      name="nombre"
                      value={form.nombre}
                      onChange={handleChange}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="iva"
                      value={form.iva ?? ""}
                      onChange={handleChange}
                      min={0}
                      max={100}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="interes"
                      value={form.interes}
                      onChange={handleChange}
                      min={0}
                      max={100}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="diasPlazo"
                      value={form.diasPlazo}
                      onChange={handleChange}
                      min={0}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="diasComer"
                      value={form.diasComer}
                      onChange={handleChange}
                      min={0}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="valorComercial"
                      value={form.valorComercial}
                      onChange={handleChange}
                      min={0}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="almacenamientoPorc"
                      value={form.almacenamientoPorc}
                      onChange={handleChange}
                      min={0}
                      max={100}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="almacenamiento$"
                      value={form.almacenamiento$}
                      onChange={handleChange}
                      min={0}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="almacenamientoIva"
                      value={form.almacenamientoIva}
                      onChange={handleChange}
                      min={0}
                      max={100}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="moraPorc"
                      value={form.moraPorc}
                      onChange={handleChange}
                      min={0}
                      max={100}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="mora$"
                      value={form.mora$}
                      onChange={handleChange}
                      min={0}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="cat"
                      value={form.cat}
                      onChange={handleChange}
                      min={0}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="cmt"
                      value={form.cmt}
                      onChange={handleChange}
                      min={0}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="cdt"
                      value={form.cdt}
                      onChange={handleChange}
                      min={0}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      name="tia"
                      value={form.tia}
                      onChange={handleChange}
                      min={0}
                      required
                    />
                  </td>
                  <td>
                    <button
                      className={`btn btn-success btn-sm w-100`}
                      onClick={handleSubmit}
                    >
                      Actualizar
                    </button>
                    <button
                      className="btn btn-secondary btn-sm w-100 mt-1"
                      onClick={() => { setEditId(null); setForm(initialForm); }}
                    >
                      Cancelar
                    </button>
                  </td>
                </tr>
              ) : (
                <tr key={plazo._id || plazo.id}>
                  <td>{plazo.nombre}</td>
                  <td>{plazo.iva}</td>
                  <td>{plazo.interes}</td>
                  <td>{plazo.diasPlazo}</td>
                  <td>{plazo.diasComer}</td>
                  <td>{plazo.valorComercial}</td>
                  <td>{plazo.almacenamientoPorc}</td>
                  <td>{plazo.almacenamiento$}</td>
                  <td>{plazo.almacenamientoIva}</td>
                  <td>{plazo.moraPorc}</td>
                  <td>{plazo.mora$}</td>
                  <td>{plazo.cat}</td>
                  <td>{plazo.cmt}</td>
                  <td>{plazo.cdt}</td>
                  <td>{plazo.tia}</td>
                  <td>
                    <button
                      className="btn btn-warning btn-sm"
                      onClick={() => handleEdit(plazo)}
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              )
            ))}
            {/* Fila de inputs para agregar nuevo plazo (solo si no se está editando) */}
            {editId === null && (
              <tr>
                <td>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="iva"
                    value={form.iva ?? ""}
                    onChange={handleChange}
                    min={0}
                    max={100}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="interes"
                    value={form.interes}
                    onChange={handleChange}
                    min={0}
                    max={100}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="diasPlazo"
                    value={form.diasPlazo}
                    onChange={handleChange}
                    min={0}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="diasComer"
                    value={form.diasComer}
                    onChange={handleChange}
                    min={0}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="valorComercial"
                    value={form.valorComercial}
                    onChange={handleChange}
                    min={0}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="almacenamientoPorc"
                    value={form.almacenamientoPorc}
                    onChange={handleChange}
                    min={0}
                    max={100}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="almacenamiento$"
                    value={form.almacenamiento$}
                    onChange={handleChange}
                    min={0}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="almacenamientoIva"
                    value={form.almacenamientoIva}
                    onChange={handleChange}
                    min={0}
                    max={100}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="moraPorc"
                    value={form.moraPorc}
                    onChange={handleChange}
                    min={0}
                    max={100}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="mora$"
                    value={form.mora$}
                    onChange={handleChange}
                    min={0}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="cat"
                    value={form.cat}
                    onChange={handleChange}
                    min={0}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="cmt"
                    value={form.cmt}
                    onChange={handleChange}
                    min={0}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="cdt"
                    value={form.cdt}
                    onChange={handleChange}
                    min={0}
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    name="tia"
                    value={form.tia}
                    onChange={handleChange}
                    min={0}
                    required
                  />
                </td>
                <td>
                  <button
                    className={`btn btn-success btn-sm w-100`}
                    onClick={handleSubmit}
                  >
                    Guardar
                  </button>
                </td>
              </tr>
            )}
            {plazos.length === 0 && (
              <tr>
                <td colSpan={16} className="number-center">
                  No hay plazos registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Plazos;