
(function() {
    // ---------- DATOS SEMILLA (con la estructura que pides, corte1 ya con exposición 15 y análisis 10)
    const estudiantesEjemplo = [
        { cedula: "11545765", nombres: "Yemay Margoth", apellidos: "Paradas Díaz" },
        { cedula: "15493736", nombres: "Niñosa Milagros", apellidos: "Casamayor" },
        { cedula: "15886727", nombres: "Diana Natale", apellidos: "Mujica Peralta" },
        { cedula: "18843706", nombres: "Nelsy Yosefina", apellidos: "Peraza Rios" },
        { cedula: "20272807", nombres: "Albans Lorena", apellidos: "Romero Prado" },
        { cedula: "20640716", nombres: "Isis Mariel", apellidos: "Mendes Rodríguez" },
        { cedula: "21395653", nombres: "Wilmary Elvira", apellidos: "Colmenarez" },
        { cedula: "21396008", nombres: "Manuela del C", apellidos: "Mendoza Perez" },
        { cedula: "22323458", nombres: "Crisbel Beimar", apellidos: "Suárez Yepez" },
        { cedula: "23489426", nombres: "Naralith Cristina", apellidos: "Rojas Rivero" },
        { cedula: "23489508", nombres: "Anilbis Verioska", apellidos: "Silva Alvarado" },
        { cedula: "23573535", nombres: "Eduardo Esteban", apellidos: "Yepez Pineda" },
        { cedula: "23573583", nombres: "Diego Raul", apellidos: "Mindola Perez" },
        { cedula: "24688401", nombres: "Daixy del Valle", apellidos: "Querales Briceño" },
        { cedula: "25161273", nombres: "Jean Carlos", apellidos: "Peña Rumbo" },
        { cedula: "25630154", nombres: "Oriana Gabriela", apellidos: "Yepez Peña" },
        { cedula: "25923038", nombres: "Krismary Maria", apellidos: "Martinez Pineda" },
        { cedula: "26121934", nombres: "Yesebell del Pilar", apellidos: "Silva Duarte" }
    ];

    const fechasCorte = ["10/04/26", "08/05/26", "05/06/26", "03/07/26"];

    // Asignatura inicial con la configuración exacta del primer corte (Expo 15, Análisis 10)
    const cortesIniciales = [
        { nombre: "Corte 1", fecha: fechasCorte[0], evaluaciones: [{ nombre: "Exposición", puntaje: 15 }, { nombre: "Análisis", puntaje: 10 }] },
        { nombre: "Corte 2", fecha: fechasCorte[1], evaluaciones: [] },
        { nombre: "Corte 3", fecha: fechasCorte[2], evaluaciones: [] },
        { nombre: "Corte 4", fecha: fechasCorte[3], evaluaciones: [] }
    ];

    // Estado global
    let asignaturas = [];
    let asignaturaActualId = null;
    let panelGeneralActivo = 'asignaturas'; // 'asignaturas' o 'todos'
    let asignaturaSeleccionadaVista = null; // para la vista general

    // ---------- INICIALIZACIÓN ----------
    function iniciar() {
        const almacenado = localStorage.getItem('controlNotasApp_v2');
        if (almacenado) {
            try {
                const parsed = JSON.parse(almacenado);
                asignaturas = parsed.asignaturas || [];
                asignaturaActualId = parsed.asignaturaActualId || null;
            } catch (e) {}
        }
        if (asignaturas.length === 0) {
            const id = generarId();
            asignaturas = [{
                id: id,
                nombre: "Organización y Sistemas",
                cortes: JSON.parse(JSON.stringify(cortesIniciales)),
                estudiantes: JSON.parse(JSON.stringify(estudiantesEjemplo)),
                notas: {}
            }];
            asignaturaActualId = id;
        }
        if (!asignaturaActualId && asignaturas.length) asignaturaActualId = asignaturas[0].id;

        // Para vista general, preseleccionar primera asignatura
        if (asignaturas.length) asignaturaSeleccionadaVista = asignaturas[0].id;

        renderTodo();
    }

    function generarId() {
        return Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    }

    function guardarLocal() {
        localStorage.setItem('controlNotasApp_v2', JSON.stringify({ asignaturas, asignaturaActualId }));
    }

    // Util
    function getAsignaturaActual() {
        return asignaturas.find(a => a.id === asignaturaActualId);
    }

    // ---------- RENDERIZADO PRINCIPAL ----------
    function renderTodo() {
        renderSelectorAsignaturas();
        renderCortesConfig();
        renderTablaNotas();
        document.getElementById('nombreAsigTabla').textContent = getAsignaturaActual()?.nombre || '';
        renderPanelGeneral(); // vista general
    }

    function renderSelectorAsignaturas() {
        const select = document.getElementById('selectAsignatura');
        select.innerHTML = '';
        asignaturas.forEach(asig => {
            const opt = document.createElement('option');
            opt.value = asig.id;
            opt.textContent = asig.nombre;
            if (asig.id === asignaturaActualId) opt.selected = true;
            select.appendChild(opt);
        });
    }

    function renderCortesConfig() {
        const asig = getAsignaturaActual();
        if (!asig) return;
        const container = document.getElementById('cortesContainer');
        container.innerHTML = '';
        asig.cortes.forEach((corte, idx) => {
            const suma = corte.evaluaciones.reduce((acc, e) => acc + (e.puntaje || 0), 0);
            const card = document.createElement('div');
            card.className = 'corte-card';
            card.innerHTML = `
                <h4>${corte.nombre} <span id="totalCorte${idx}" style="color:${suma>25?'red':'inherit'};">${suma}/25</span></h4>
                <div class="fecha-corte">📅 ${corte.fecha}</div>
                <div id="evalList-${idx}"></div>
                <button class="btn" style="margin-top:10px; padding:6px 12px; font-size:0.8rem;" onclick="agregarEvaluacion(${idx})">➕ Evaluación</button>
            `;
            container.appendChild(card);
            const evalDiv = document.getElementById(`evalList-${idx}`);
            actualizarEvalList(idx, evalDiv);
        });
    }

    function actualizarEvalList(idxCorte, container) {
        const asig = getAsignaturaActual();
        if (!asig) return;
        const corte = asig.cortes[idxCorte];
        container.innerHTML = '';
        corte.evaluaciones.forEach((evalObj, i) => {
            const item = document.createElement('div');
            item.className = 'eval-item';
            item.innerHTML = `
                <input type="text" value="${evalObj.nombre}" placeholder="nombre" onchange="cambiarEvalNombre(${idxCorte}, ${i}, this.value)">
                <input type="number" value="${evalObj.puntaje}" min="0" max="25" step="0.1" onchange="cambiarEvalPuntaje(${idxCorte}, ${i}, this.value)">
                <button onclick="eliminarEval(${idxCorte}, ${i})">✕</button>
            `;
            container.appendChild(item);
        });
        const totalSpan = document.getElementById(`totalCorte${idxCorte}`);
        if (totalSpan) {
            const suma = corte.evaluaciones.reduce((acc, e) => acc + (e.puntaje||0),0);
            totalSpan.textContent = suma + '/25';
            totalSpan.style.color = suma > 25 ? 'red' : 'inherit';
        }
    }

    // Funciones globales de evaluaciones
    window.agregarEvaluacion = (idxCorte) => {
        const asig = getAsignaturaActual();
        asig.cortes[idxCorte].evaluaciones.push({ nombre: 'Nueva', puntaje: 0 });
        renderCortesConfig();
        renderTablaNotas(); // cambia columnas
        guardarLocal();
    };
    window.cambiarEvalNombre = (idxCorte, idxEval, val) => {
        const asig = getAsignaturaActual();
        asig.cortes[idxCorte].evaluaciones[idxEval].nombre = val;
        renderCortesConfig(); 
        renderTablaNotas();
        guardarLocal();
    };
    window.cambiarEvalPuntaje = (idxCorte, idxEval, val) => {
        const asig = getAsignaturaActual();
        asig.cortes[idxCorte].evaluaciones[idxEval].puntaje = parseFloat(val) || 0;
        renderCortesConfig();
        renderTablaNotas(); // los inputs de nota cambian el max
        guardarLocal();
    };
    window.eliminarEval = (idxCorte, idxEval) => {
        const asig = getAsignaturaActual();
        asig.cortes[idxCorte].evaluaciones.splice(idxEval, 1);
        renderCortesConfig();
        renderTablaNotas();
        guardarLocal();
    };
    window.guardarEstructuraEvaluaciones = () => {
        guardarLocal();
        mostrarMensaje('Estructura guardada', 'exito');
    };

    // Tabla de notas
    function renderTablaNotas() {
        const asig = getAsignaturaActual();
        if (!asig) return;
        const estudiantes = asig.estudiantes || [];
        const cortes = asig.cortes;
        const notas = asig.notas || {};

        let html = '<table><thead><tr><th>Cédula</th><th>Estudiante</th>';
        cortes.forEach((c, i) => {
            if (c.evaluaciones.length) {
                html += `<th colspan="${c.evaluaciones.length}" style="background:#3079b0;">${c.nombre}</th>`;
            } else {
                html += `<th colspan="1" style="background:#7b9fc0;">${c.nombre} (sin eval)</th>`;
            }
        });
        html += '<th>Total C1</th><th>Total C2</th><th>Total C3</th><th>Total C4</th><th>Promedio</th></tr>';

        // Subfila con nombres de evaluaciones
        html += '<tr><th></th><th></th>';
        cortes.forEach(c => {
            if (c.evaluaciones.length) {
                c.evaluaciones.forEach(e => html += `<th style="background:#9bb6d0; font-weight:normal;">${e.nombre}<br>${e.puntaje}pts</th>`);
            } else {
                html += '<th style="background:#9bb6d0;">-</th>';
            }
        });
        html += '<th></th><th></th><th></th><th></th><th></th></tr></thead><tbody>';

        estudiantes.forEach(est => {
            html += '<tr>';
            html += `<td class="est-info">${est.cedula}</td>`;
            html += `<td class="est-info">${est.nombres} ${est.apellidos}</td>`;
            let totales = [0,0,0,0];

            cortes.forEach((corte, idxC) => {
                if (corte.evaluaciones.length) {
                    corte.evaluaciones.forEach((evalObj, idxE) => {
                        const key = `${est.cedula}_${idxC}_${idxE}`;
                        const nota = notas[key] !== undefined ? notas[key] : '';
                        html += `<td><input class="nota-input" type="number" min="0" max="${evalObj.puntaje}" step="0.1" value="${nota}" onchange="actualizarNota('${est.cedula}',${idxC},${idxE},this.value)"></td>`;
                        if (nota !== '') totales[idxC] += parseFloat(nota) || 0;
                    });
                } else {
                    html += '<td>-</td>';
                }
            });

            totales.forEach(t => html += `<td class="total-corte-col">${t.toFixed(2)}</td>`);
            let sumaTotal = totales.reduce((a,b)=>a+b,0);
            if (sumaTotal>100) sumaTotal=100;
            html += `<td class="promedio-col">${sumaTotal.toFixed(2)}</td></tr>`;
        });
        html += '</tbody></table>';
        document.getElementById('tablaNotasContainer').innerHTML = html;
    }

    window.actualizarNota = (ced, idxC, idxE, val) => {
        const asig = getAsignaturaActual();
        if (!asig) return;
        if (!asig.notas) asig.notas = {};
        const key = `${ced}_${idxC}_${idxE}`;
        if (val === '') delete asig.notas[key];
        else asig.notas[key] = parseFloat(val) || 0;
        guardarLocal();
        renderTablaNotas();
    };

    // Gestión estudiantes
    window.agregarEstudiante = () => {
        const ced = document.getElementById('cedulaNuevo').value.trim();
        const nom = document.getElementById('nombreNuevo').value.trim();
        const ape = document.getElementById('apellidoNuevo').value.trim();
        if (!ced || !nom || !ape) return mostrarMensaje('Completa todos', 'error');
        const asig = getAsignaturaActual();
        if (asig.estudiantes.some(e => e.cedula === ced)) return mostrarMensaje('Cédula ya existe', 'error');
        asig.estudiantes.push({ cedula: ced, nombres: nom, apellidos: ape });
        guardarLocal();
        renderTablaNotas();
        renderPanelGeneral(); // actualizar vista general
        document.getElementById('cedulaNuevo').value = '';
        document.getElementById('nombreNuevo').value = '';
        document.getElementById('apellidoNuevo').value = '';
    };

    window.restaurarEstudiantesEjemplo = () => {
        const asig = getAsignaturaActual();
        asig.estudiantes = JSON.parse(JSON.stringify(estudiantesEjemplo));
        guardarLocal();
        renderTablaNotas();
        renderPanelGeneral();
    };

    // Asignaturas
    window.agregarAsignatura = () => {
        const nom = document.getElementById('nuevaAsignatura').value.trim();
        if (!nom) return mostrarMensaje('Nombre requerido', 'error');
        const newId = generarId();
        asignaturas.push({
            id: newId,
            nombre: nom,
            cortes: JSON.parse(JSON.stringify(cortesIniciales)), // copia estructura base
            estudiantes: JSON.parse(JSON.stringify(estudiantesEjemplo)),
            notas: {}
        });
        asignaturaActualId = newId;
        guardarLocal();
        renderTodo();
        document.getElementById('nuevaAsignatura').value = '';
    };

    window.cambiarAsignatura = () => {
        const select = document.getElementById('selectAsignatura');
        asignaturaActualId = select.value;
        guardarLocal();
        renderCortesConfig();
        renderTablaNotas();
        document.getElementById('nombreAsigTabla').textContent = getAsignaturaActual()?.nombre || '';
    };

    window.guardarTodasLasNotas = () => {
        guardarLocal();
        mostrarMensaje('Notas guardadas', 'exito');
    };

    // ---------- VISTA GENERAL ----------
    function renderPanelGeneral() {
        const cont = document.getElementById('panelGeneralContenido');
        if (panelGeneralActivo === 'asignaturas') {
            let html = '<div class="panel-con-listas">';
            html += '<div class="lista-cards"><h4>Asignaturas</h4>';
            asignaturas.forEach(asig => {
                const selected = (asignaturaSeleccionadaVista === asig.id) ? 'seleccionada' : '';
                html += `<div class="asignatura-item ${selected}" onclick="seleccionarAsignaturaVista('${asig.id}')">${asig.nombre} (${asig.estudiantes.length} est.)</div>`;
            });
            html += '</div>';

            const asigSel = asignaturas.find(a => a.id === asignaturaSeleccionadaVista);
            html += '<div class="lista-estudiantes"><h4>Estudiantes en ';
            html += asigSel ? asigSel.nombre : '...';
            html += '</h4>';
            if (asigSel) {
                asigSel.estudiantes.forEach(e => {
                    html += `<span class="estudiante-tag">${e.cedula} ${e.nombres} ${e.apellidos}</span>`;
                });
            }
            html += '</div></div>';
            cont.innerHTML = html;
        } else {
            // Todos los estudiantes (sin repetir cédula)
            let estudiantesUnicos = new Map();
            asignaturas.forEach(asig => {
                asig.estudiantes.forEach(e => {
                    if (!estudiantesUnicos.has(e.cedula)) {
                        estudiantesUnicos.set(e.cedula, e);
                    }
                });
            });
            const uniqueArray = Array.from(estudiantesUnicos.values());
            let html = '<div><h4>Total de estudiantes en el sistema (sin duplicados)</h4>';
            uniqueArray.forEach(e => {
                html += `<span class="estudiante-tag">${e.cedula} ${e.nombres} ${e.apellidos}</span>`;
            });
            html += '</div>';
            cont.innerHTML = html;
        }
    }

    window.mostrarPanelGeneral = (tab) => {
        panelGeneralActivo = tab;
        document.getElementById('tabAsignaturasBtn').className = tab==='asignaturas' ? 'tab-btn activo' : 'tab-btn';
        document.getElementById('tabTodosEstBtn').className = tab==='todos' ? 'tab-btn activo' : 'tab-btn';
        renderPanelGeneral();
    };

    window.seleccionarAsignaturaVista = (id) => {
        asignaturaSeleccionadaVista = id;
        renderPanelGeneral();
    };

    // Respaldos
    window.exportarDatos = () => {
        const dataStr = JSON.stringify({ asignaturas, asignaturaActualId }, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'respaldo_notas.json';
        a.click();
        URL.revokeObjectURL(url);
    };
    window.importarDatos = () => document.getElementById('importFile').click();
    window.cargarArchivoRespaldo = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const obj = JSON.parse(ev.target.result);
                if (obj.asignaturas) {
                    asignaturas = obj.asignaturas;
                    asignaturaActualId = obj.asignaturaActualId || (asignaturas[0]?.id || null);
                    asignaturaSeleccionadaVista = asignaturas[0]?.id || null;
                    guardarLocal();
                    renderTodo();
                    mostrarMensaje('Respaldo cargado', 'exito');
                } else throw new Error();
            } catch { mostrarMensaje('Archivo inválido', 'error'); }
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    function mostrarMensaje(texto, tipo) {
        const msg = document.getElementById('mensaje');
        msg.textContent = texto;
        msg.className = 'mensaje-flotante ' + (tipo==='error'?'error-flotante':'');
        msg.style.display = 'block';
        setTimeout(() => msg.style.display = 'none', 2500);
    }

    // Arrancar
    iniciar();
})();
