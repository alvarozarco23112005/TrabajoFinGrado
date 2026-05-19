// Nombre de la llave donde se guardarán los datos en el navegador
const STORAGE_KEY = 'inventario_tfg_productos';

export const db = {
  // 1. OBTENER TODOS LOS PRODUCTOS
  obtenerProductos: () => {
    const productos = localStorage.getItem(STORAGE_KEY);
    // Si existen productos, los transformamos de texto JSON a un Array de JavaScript.
    // Si no existen, devolvemos un array vacío [].
    return productos ? JSON.parse(productos) : [];
  },

  // 2. GUARDAR O ACTUALIZAR UN PRODUCTO
  guardarProducto: (nuevoProducto) => {
    const productos = db.obtenerProductos();
    
    // Comprobamos si el producto ya existe (por su ID) para actualizarlo,
    // o si es uno nuevo para añadirlo.
    const index = productos.findIndex(p => p.id === nuevoProducto.id);

    if (index !== -1) {
      // Si ya existe, lo actualizamos
      productos[index] = nuevoProducto;
    } else {
      // Si no existe, le asignamos un ID único basado en el tiempo actual y lo añadimos
      nuevoProducto.id = Date.now().toString();
      productos.push(nuevoProducto);
    }

    // Guardamos el array actualizado convirtiéndolo en texto string
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productos));
    return productos;
  },

  // 3. ELIMINAR UN PRODUCTO
  eliminarProducto: (id) => {
    const productos = db.obtenerProductos();
    // Filtramos la lista para dejar fuera el producto que queremos borrar
    const productosFiltrados = productos.filter(p => p.id !== id);
    
    // Guardamos la nueva lista en el localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productosFiltrados));
    return productosFiltrados;
  }
};