function obtenerCabecerasJSON() {
    const headers = {
        "Content-Type": "application/json"
    };
    const token = localStorage.getItem("token");
    if (token) {
        headers["Authorization"] = "Bearer " + token;
    }
    return headers;
}

function obtenerCabecerasAuth() {
    const headers = {};
    const token = localStorage.getItem("token");
    if (token) {
        headers["Authorization"] = "Bearer " + token;
    }
    return headers;
}

function mostrarMensajeEstado(texto, esError = false) {
    const contenedor = document.getElementById("mensajeRegistro");
    if (contenedor) {
        contenedor.className = esError
            ? "mt-3 small text-danger fw-semibold"
            : "mt-3 small text-success fw-semibold";
        contenedor.textContent = texto;
    }
}

function listarLibros() {
    const tabla = document.getElementById("tablaLibros");
    if (!tabla) return;

    fetch("/api/libros/", {
        headers: obtenerCabecerasAuth()
    })
    .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.error || data.msg || `Error (${response.status}) al cargar libros`);
        }
        return data;
    })
    .then(data => {
        tabla.innerHTML = "";

        if (!Array.isArray(data) || data.length === 0) {
            const fila = tabla.insertRow();
            const celda = fila.insertCell();
            celda.colSpan = 5;
            celda.textContent = "No hay libros registrados";
            return;
        }

        for (let i = 0; i < data.length; i++) {
            const fila = tabla.insertRow();

            fila.insertCell().textContent = data[i].id;
            fila.insertCell().textContent = data[i].titulo;
            fila.insertCell().textContent = data[i].autor;
            fila.insertCell().textContent = data[i].stock;

            const celda = fila.insertCell();

            const modificar = document.createElement("a");
            modificar.textContent = "Modificar";
            modificar.href = "/modificar-libro/" + data[i].id;
            modificar.className = "btn btn-sm btn-outline-morado";
            celda.appendChild(modificar);

            celda.appendChild(document.createTextNode(" "));

            const eliminar = document.createElement("button");
            eliminar.type = "button";
            eliminar.textContent = "Eliminar";
            eliminar.className = "btn btn-sm btn-danger";
            eliminar.onclick = function () {
                eliminarLibro(data[i].id);
            };
            celda.appendChild(eliminar);
        }
    })
    .catch(error => {
        console.log(error);
        alert(error.message || "Error al listar los libros");
    });
}

function registrarLibro() {
    const tituloInput = document.getElementById("titulo");
    const autorInput = document.getElementById("autor");
    const stockInput = document.getElementById("stock");

    if (!tituloInput || !autorInput || !stockInput) {
        alert("No se encontraron los campos del formulario");
        return;
    }

    const titulo = tituloInput.value.trim();
    const autor = autorInput.value.trim();
    const stockRaw = stockInput.value.trim();

    if (titulo === "" || autor === "" || stockRaw === "") {
        alert("Complete todos los campos");
        return;
    }

    const stock = Number(stockRaw);

    if (!Number.isInteger(stock) || stock < 0) {
        alert("El stock debe ser un número entero no negativo");
        return;
    }

    const libro = {
        titulo: titulo,
        autor: autor,
        stock: stock
    };

    fetch("/api/libros", {
        method: "POST",
        headers: obtenerCabecerasJSON(),
        body: JSON.stringify(libro)
    })
    .then(async response => {
        const data = await response.json().catch(() => ({}));
        return { ok: response.ok, status: response.status, data };
    })
    .then(({ ok, status, data }) => {
        if (!ok || data.error) {
            const textoError = data.error || data.msg || `Error (${status}) al registrar el libro`;
            mostrarMensajeEstado(textoError, true);
            alert(textoError);
            return;
        }

        const textoExito = data.mensaje || data.msg || "Libro registrado correctamente";
        mostrarMensajeEstado(textoExito, false);
        alert(textoExito);

        tituloInput.value = "";
        autorInput.value = "";
        stockInput.value = "";
    })
    .catch(error => {
        console.log(error);
        mostrarMensajeEstado("Error de conexión con el servidor", true);
        alert("Error de conexión con el servidor");
    });
}

function buscarLibro() {
    const inputId = document.getElementById("idBuscar");
    if (!inputId) return;

    const id = inputId.value.trim();

    if (id === "" || Number(id) <= 0) {
        alert("Ingrese un ID válido");
        return;
    }

    fetch("/api/libros/" + id)
    .then(response => response.json())
    .then(data => {
        const resultado = document.getElementById("resultadoBusqueda");
        if (!resultado) return;

        if (data.error) {
            resultado.textContent = data.error;
        } else {
            resultado.textContent =
                "ID: " + data.id + "\n" +
                "Título: " + data.titulo + "\n" +
                "Autor: " + data.autor + "\n" +
                "Stock: " + data.stock;
        }
    })
    .catch(error => {
        console.log(error);
        alert("Error al consultar el libro");
    });
}

function cargarLibroEditar() {
    const campoId = document.getElementById("editarId");
    if (!campoId) return;

    const id = campoId.value;

    fetch("/api/libros/" + id)
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
            return;
        }

        document.getElementById("editarTitulo").value = data.titulo;
        document.getElementById("editarAutor").value = data.autor;
        document.getElementById("editarStock").value = data.stock;
    })
    .catch(error => console.log(error));
}

function modificarLibro() {
    const id = document.getElementById("editarId").value;
    const titulo = document.getElementById("editarTitulo").value.trim();
    const autor = document.getElementById("editarAutor").value.trim();
    const stockRaw = document.getElementById("editarStock").value.trim();

    if (titulo === "" || autor === "" || stockRaw === "") {
        alert("Complete todos los campos");
        return;
    }

    const stock = Number(stockRaw);

    if (!Number.isInteger(stock) || stock < 0) {
        alert("El stock debe ser un número entero no negativo");
        return;
    }

    const libro = {
        titulo: titulo,
        autor: autor,
        stock: stock
    };

    fetch("/api/libros/" + id, {
        method: "PUT",
        headers: obtenerCabecerasJSON(),
        body: JSON.stringify(libro)
    })
    .then(async response => {
        const data = await response.json().catch(() => ({}));
        return { ok: response.ok, status: response.status, data };
    })
    .then(({ ok, status, data }) => {
        if (!ok || data.error) {
            alert(data.error || data.msg || `Error (${status}) al modificar el libro`);
        } else {
            alert(data.mensaje || data.msg || "Libro modificado correctamente");
            window.location.href = "/libros";
        }
    })
    .catch(error => {
        console.log(error);
        alert("Error al modificar el libro");
    });
}

function eliminarLibro(id) {
    if (!confirm("¿Desea eliminar este libro?")) {
        return;
    }

    fetch("/api/libros/" + id, {
        method: "DELETE",
        headers: obtenerCabecerasAuth()
    })
    .then(async response => {
        const data = await response.json().catch(() => ({}));
        return { ok: response.ok, status: response.status, data };
    })
    .then(({ ok, status, data }) => {
        if (!ok || data.error) {
            alert(data.error || data.msg || `Error (${status}) al eliminar el libro`);
        } else {
            alert(data.mensaje || data.msg || "Libro eliminado correctamente");
            listarLibros();
        }
    })
    .catch(error => console.log(error));
}

function cargarLibros() {
    const select = document.getElementById("libro") ||
                   document.getElementById("prestamoLibro");

    if (!select) return;

    fetch("/api/libros/", {
        headers: obtenerCabecerasAuth()
    })
    .then(response => response.json())
    .then(data => {
        if (!Array.isArray(data)) {
            if (data.error || data.msg) {
                alert(data.error || data.msg);
            }
            return;
        }

        select.innerHTML = '<option value="">Seleccione un libro</option>';

        for (let i = 0; i < data.length; i++) {
            if (data[i].stock > 0) {
                const opcion = document.createElement("option");
                opcion.value = data[i].id;
                opcion.textContent = data[i].titulo + " - Stock: " + data[i].stock;
                select.appendChild(opcion);
            }
        }
    })
    .catch(error => console.log(error));
}

function cargarPrestamos() {
    const tabla = document.getElementById("tablaPrestamos");
    if (!tabla) return;

    fetch("/api/prestamos")
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
            return;
        }

        tabla.innerHTML = "";
        let cantidad = 0;

        for (let i = 0; i < data.length; i++) {
            if (data[i].estado === "pendiente") {
                cantidad++;
                const fila = tabla.insertRow();

                fila.insertCell().textContent = data[i].id;
                fila.insertCell().textContent = data[i].libro;
                fila.insertCell().textContent = data[i].estudiante;

                const boton = document.createElement("button");
                boton.type = "button";
                boton.textContent = "Devolver";
                boton.className = "btn btn-sm btn-success";
                boton.onclick = function () {
                    devolverPrestamo(data[i].id);
                };

                fila.insertCell().appendChild(boton);
            }
        }

        if (cantidad === 0) {
            const fila = tabla.insertRow();
            const celda = fila.insertCell();
            celda.colSpan = 4;
            celda.textContent = "No hay préstamos pendientes";
        }
    })
    .catch(error => console.log(error));
}

function registrarPrestamo() {
    const select = document.getElementById("libro") ||
                   document.getElementById("prestamoLibro");
    const campo = document.getElementById("estudiante") ||
                  document.getElementById("prestamoEstudiante");

    if (!select || !campo) {
        alert("No se encontraron los campos del préstamo");
        return;
    }

    const libro_id = Number(select.value);
    const estudiante = campo.value.trim();

    if (!libro_id || estudiante === "") {
        alert("Seleccione un libro y escriba el estudiante");
        return;
    }

    const prestamo = {
        libro_id: libro_id,
        estudiante: estudiante
    };

    fetch("/api/prestamos", {
        method: "POST",
        headers: obtenerCabecerasJSON(),
        body: JSON.stringify(prestamo)
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
        } else {
            alert(data.mensaje || data.msg || "Préstamo registrado correctamente");
            campo.value = "";
            cargarLibros();
            cargarPrestamos();
        }
    })
    .catch(error => {
        console.log(error);
        alert("Error de conexión con el servidor");
    });
}

function devolverPrestamo(id) {
    fetch("/api/prestamos/" + id, {
        method: "PATCH",
        headers: obtenerCabecerasAuth()
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
        } else {
            alert(data.mensaje || data.msg || "Devolución registrada correctamente");
            cargarLibros();
            cargarPrestamos();
        }
    })
    .catch(error => {
        console.log(error);
        alert("Error de conexión con el servidor");
    });
}

function listarPrestamosLista() {
    const lista = document.getElementById("listaItems");
    if (!lista) return;

    fetch("/api/prestamos")
    .then(response => response.json())
    .then(data => {
        lista.innerHTML = "";

        for (let i = 0; i < data.length; i++) {
            const item = document.createElement("li");
            item.textContent = data[i].libro + " - " + data[i].estudiante + " (" + data[i].estado + ")";
            lista.appendChild(item);
        }
    })
    .catch(error => console.log(error));
}

function iniciarSesion() {
    const usuarioInput = document.getElementById("loginUsuario");
    const passwordInput = document.getElementById("loginPassword");

    if (!usuarioInput || !passwordInput) return;

    const usuario = usuarioInput.value.trim();
    const password = passwordInput.value;

    if (usuario === "" || password === "") {
        alert("Ingrese usuario y contraseña");
        return;
    }

    fetch("/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username: usuario, password: password })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error || !data.access_token) {
            alert(data.error || data.msg || "Credenciales incorrectas");
        } else {
            localStorage.setItem("token", data.access_token);
            alert("Sesión iniciada correctamente");
            window.location.href = "/";
        }
    })
    .catch(error => {
        console.log(error);
        alert("Error de conexión con el servidor");
    });
}

function cerrarSesion() {
    localStorage.removeItem("token");
    alert("Sesión cerrada");
    window.location.href = "/";
}

function actualizarMenuSesion() {
    const enlace = document.getElementById("enlaceSesion");
    if (!enlace) return;

    if (localStorage.getItem("token")) {
        enlace.textContent = "Cerrar sesión";
        enlace.href = "#";
        enlace.onclick = function (evento) {
            evento.preventDefault();
            cerrarSesion();
        };
    } else {
        enlace.textContent = "Iniciar sesión";
        enlace.href = "/login";
        enlace.onclick = null;
    }
}