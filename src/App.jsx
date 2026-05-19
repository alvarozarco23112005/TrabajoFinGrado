import { useState, useEffect } from 'react';
import { db } from './db';

function App() {
  // 1. ESTADOS DE LA APLICACIÓN
  const [productos, setProductos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('Lácteos');
  const [cantidad, setCantidad] = useState(1);
  const [fechaCaducidad, setFechaCaducidad] = useState('');
  const [busqueda, setBusqueda] = useState(''); // Estado para el buscador

  // 2. CARGAR PRODUCTOS AL INICIAR
  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = () => {
    const datos = db.obtenerProductos();
    // Ordenamos por fecha de caducidad (más cercanos primero)
    const ordenados = datos.sort((a, b) => new Date(a.fechaCaducidad) - new Date(b.fechaCaducidad));
    setProductos(ordenados);
  };

  // 3. MANEJAR ENVÍO DEL FORMULARIO
  const manejarGuardar = (e) => {
    e.preventDefault();

    if (!nombre || !fechaCaducidad || cantidad < 1) {
      alert('Por favor, rellena todos los campos correctamente.');
      return;
    }

    const nuevoProducto = {
      nombre,
      categoria,
      cantidad: parseInt(cantidad),
      fechaCaducidad
    };

    db.guardarProducto(nuevoProducto);
    
    // Limpiar formulario
    setNombre('');
    setCantidad(1);
    setFechaCaducidad('');

    cargarProductos();
  };

  // 4. ELIMINAR UN PRODUCTO
  const manejarEliminar = (id) => {
    if (confirm('¿Seguro que deseas eliminar este producto?')) {
      db.eliminarProducto(id);
      cargarProductos();
    }
  };

  // 5. CÁLCULO DE DÍAS Y COLORES DE ALERTA
  const obtenerAlertaColor = (fechaStr) => {
    const hoy = new Date();
    hoy.setHours(0,0,0,0);
    const fechaCad = new Date(fechaStr);
    fechaCad.setHours(0,0,0,0);

    const diferenciaTiempo = fechaCad - hoy;
    const diasRestantes = Math.ceil(diferenciaTiempo / (1000 * 60 * 60 * 24));

    if (diasRestantes <= 3) return { color: '#ff4d4d', texto: '¡Caduca ya! 🚨' };
    if (diasRestantes <= 7) return { color: '#ffae42', texto: 'Consumir pronto ⚠️' };
    return { color: '#2ecc71', texto: 'En buen estado ✅' };
  };

  // 6. FILTRADO DE LA LISTA EN TIEMPO REAL
  const productosFiltrados = productos.filter(prod => 
    prod.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: '"Segoe UI", Roboto, sans-serif', color: '#333' }}>
      
      <header style={{ textAlign: 'center', marginBottom: '30px', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
        <h1 style={{ color: '#2c3e50', margin: 0 }}>📦 EcoStock</h1>
        <p style={{ color: '#7f8c8d', margin: '5px 0 0 0' }}>Gestión Inteligente de Inventario y Caducidad (TFG)</p>
      </header>

      {/* SECCIÓN DEL FORMULARIO */}
      <section style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h2 style={{ marginTop: 0, fontSize: '20px', color: '#34495e' }}>Añadir Nuevo Producto</h2>
        
        <form onSubmit={manejarGuardar} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nombre del Producto:</label>
            <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Tomates, Yogur..." style={{ width: '90%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Categoría:</label>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)} style={{ width: '95%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}>
              <option value="Lácteos">Lácteos / Derivados</option>
              <option value="Carnes/Pescados">Carnes / Pescados</option>
              <option value="Frutas/Verduras">Frutas / Verduras</option>
              <option value="Despensa">Despensa (Pastas, Arroz, Conservas)</option>
              <option value="Bebidas">Bebidas</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Cantidad:</label>
            <input type="number" min="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} style={{ width: '90%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Fecha de Caducidad:</label>
            <input type="date" value={fechaCaducidad} onChange={(e) => setFechaCaducidad(e.target.value)} style={{ width: '90%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }} />
          </div>

          <button type="submit" style={{ gridColumn: 'span 2', padding: '12px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px' }}>
            💾 Guardar en Inventario
          </button>
        </form>
      </section>

      {/* SECCIÓN DEL LISTADO */}
      <section>
        <h2 style={{ fontSize: '20px', color: '#34495e', marginBottom: '15px' }}>Inventario Actual ({productos.length} productos)</h2>
        
        {/* BARRA DE BÚSQUEDA */}
        <div style={{ marginBottom: '20px' }}>
          <input 
            type="text" 
            value={busqueda} 
            onChange={(e) => setBusqueda(e.target.value)} 
            placeholder="🔍 Buscar producto por nombre..." 
            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box', fontSize: '15px' }} 
          />
        </div>
        
        {productosFiltrados.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#95a5a6', fontStyle: 'italic', padding: '20px' }}>No se han encontrado productos.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {productosFiltrados.map((prod) => {
              const alerta = obtenerAlertaColor(prod.fechaCaducidad);
              return (
                <div key={prod.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', backgroundColor: 'white', borderRadius: '6px', borderLeft: `6px solid ${alerta.color}`, boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                  <div>
                    <h3 style={{ margin: '0 0 5px 0', fontSize: '18px' }}>{prod.nombre} <span style={{ fontSize: '14px', color: '#7f8c8d', fontWeight: 'normal' }}>x{prod.cantidad}</span></h3>
                    <span style={{ fontSize: '12px', backgroundColor: '#eee', padding: '4px 8px', borderRadius: '12px', marginRight: '10px', fontWeight: 'bold', color: '#555' }}>{prod.categoria}</span>
                    <span style={{ fontSize: '13px', color: '#555' }}>Caduca el: <strong>{prod.fechaCaducidad}</strong></span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontWeight: 'bold', color: alerta.color, fontSize: '14px', backgroundColor: alerta.color + '15', padding: '5px 10px', borderRadius: '4px' }}>
                      {alerta.texto}
                    </span>
                    <button onClick={() => manejarEliminar(prod.id)} style={{ padding: '8px 12px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                      🗑️ Borrar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}

export default App;