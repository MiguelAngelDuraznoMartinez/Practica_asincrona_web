const btnCargar = document.getElementById('btnCargar');
const mensaje = document.getElementById('mensaje');
const listaProductos = document.getElementById('listaProductos');

// Elementos de las mejoras
const controles = document.getElementById('controles');
const buscador = document.getElementById('buscador');
const filtroCategoria = document.getElementById('filtroCategoria');
const formAgregar = document.getElementById('formAgregar');

let productosData = []; 

// Eventos
btnCargar.addEventListener('click', cargarProductos);
buscador.addEventListener('input', renderizarProductos);
filtroCategoria.addEventListener('change', renderizarProductos);
formAgregar.addEventListener('submit', agregarProducto);

async function cargarProductos() {
  // ⏳ MEJORA: Animación/Mensaje de carga
  mensaje.innerHTML = '⏳ <em>Obteniendo información del servidor...</em>';
  listaProductos.innerHTML = '';
  
  try {
    const respuesta = await fetch('/api/productos');
    if (!respuesta.ok) throw new Error('No se pudo obtener la información');

    productosData = await respuesta.json(); 
    
    mensaje.textContent = '✅ Productos cargados y listos';
    
    // Mostrar controles ocultos
    controles.style.display = 'flex';
    formAgregar.style.display = 'block';
    btnCargar.style.display = 'none'; 
    
    renderizarProductos(); 

  } catch (error) {
    mensaje.textContent = '❌ Ocurrió un error al cargar los productos';
    console.error(error);
  }
}

function renderizarProductos() {
  listaProductos.innerHTML = '';
  
  const textoBuscado = buscador.value.toLowerCase();
  const categoriaSeleccionada = filtroCategoria.value;

  // 🔎 y 🗂 MEJORA: Filtrar productos
  const productosFiltrados = productosData.filter(producto => {
    const coincideTexto = producto.nombre.toLowerCase().includes(textoBuscado);
    const coincideCategoria = categoriaSeleccionada === 'Todas' || producto.categoria === categoriaSeleccionada;
    return coincideTexto && coincideCategoria;
  });

  // ❌ MEJORA: Mensaje "sin resultados"
  if (productosFiltrados.length === 0) {
    listaProductos.innerHTML = '<p class="sin-resultados">❌ No se encontraron productos que coincidan con tu búsqueda.</p>';
    return;
  }

  // Dibujar tarjetas filtradas
  productosFiltrados.forEach(producto => {
    const tarjeta = document.createElement('div');
    tarjeta.classList.add('tarjeta');
    tarjeta.innerHTML = `
      <h3>${producto.nombre}</h3>
      <p><strong>Precio:</strong> $${producto.precio}</p>
      <p><strong>Categoría:</strong> ${producto.categoria}</p>
    `;
    listaProductos.appendChild(tarjeta);
  });
}

// ➕ MEJORA: Función para agregar producto mediante POST
async function agregarProducto(evento) {
  evento.preventDefault(); 
  
  const nuevoProducto = {
    nombre: document.getElementById('nuevoNombre').value,
    precio: parseFloat(document.getElementById('nuevoPrecio').value),
    categoria: document.getElementById('nuevaCategoria').value
  };

  mensaje.innerHTML = '⏳ <em>Guardando nuevo producto...</em>';

  try {
    // Petición asíncrona enviando datos al servidor
    const respuesta = await fetch('/api/productos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevoProducto)
    });

    if (!respuesta.ok) throw new Error('Error al guardar');

    // Limpiar formulario y recargar la lista de productos
    formAgregar.reset();
    await cargarProductos(); 

  } catch (error) {
    mensaje.textContent = '❌ Error al intentar agregar el producto';
    console.error(error);
  }
}