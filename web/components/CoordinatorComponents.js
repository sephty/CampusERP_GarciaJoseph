// CoordinatorComponents - Componentes para la sección de coordinación
import { UI, showModal, closeModal, showToast, getStatusBadgeClass } from './UIComponents.js';

// ==================== CAMPERS TAB ====================

export function renderCampersTab(container, camperService, app) {
    const campers = camperService.getAll();

    container.innerHTML = `
        <div class="search-bar">
            <input type="text" class="search-input" id="camper-search" placeholder="Buscar camper...">
            <select class="filter-select" id="camper-filter">
                <option value="">Todos los estados</option>
                ${camperService.validStates.map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
            <button class="btn btn-primary" id="add-camper-btn">+ Nuevo Camper</button>
        </div>
        <div class="table-container">
            ${campers.length > 0 ? `
                <table class="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Estado</th>
                            <th>Riesgo</th>
                            <th>Nota Inicial</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${campers.map(c => `
                            <tr>
                                <td>${c.id}</td>
                                <td>${c.nombres} ${c.apellidos}</td>
                                <td><span class="badge ${getStatusBadgeClass(c.estado)}">${c.estado}</span></td>
                                <td><span class="badge ${c.riesgo === 'Alto' ? 'badge-danger' : 'badge-success'}">${c.riesgo}</span></td>
                                <td>${c.notaInicial ? c.notaInicial.promedio.toFixed(2) : '-'}</td>
                                <td class="table-actions">
                                    <button class="btn btn-sm btn-outline" onclick="app.editCamper('${c.id}')">Editar</button>
                                    <button class="btn btn-sm btn-danger" onclick="app.deleteCamper('${c.id}')">Eliminar</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : `
                <div class="table-empty">
                    <p>No hay campers registrados</p>
                    <button class="btn btn-primary" onclick="app.showCamperForm()">Registrar Primer Camper</button>
                </div>
            `}
        </div>
    `;

    document.getElementById('add-camper-btn')?.addEventListener('click', () => showCamperForm(camperService, app));
    document.getElementById('camper-search')?.addEventListener('input', (e) => filterCampers(e.target.value, camperService));
    document.getElementById('camper-filter')?.addEventListener('change', (e) => filterCampersByStatus(e.target.value, camperService));
}

function filterCampers(query, camperService) {
    const filtered = query ? camperService.search(query) : camperService.getAll();
    updateCampersTable(filtered);
}

function filterCampersByStatus(status, camperService) {
    const filtered = status ? camperService.getByEstado(status) : camperService.getAll();
    updateCampersTable(filtered);
}

function updateCampersTable(campers) {
    const tbody = document.querySelector('#coordinator-content tbody');
    if (!tbody) return;

    tbody.innerHTML = campers.map(c => `
        <tr>
            <td>${c.id}</td>
            <td>${c.nombres} ${c.apellidos}</td>
            <td><span class="badge ${getStatusBadgeClass(c.estado)}">${c.estado}</span></td>
            <td><span class="badge ${c.riesgo === 'Alto' ? 'badge-danger' : 'badge-success'}">${c.riesgo}</span></td>
            <td>${c.notaInicial ? c.notaInicial.promedio.toFixed(2) : '-'}</td>
            <td class="table-actions">
                <button class="btn btn-sm btn-outline" onclick="app.editCamper('${c.id}')">Editar</button>
                <button class="btn btn-sm btn-danger" onclick="app.deleteCamper('${c.id}')">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

export function showCamperForm(camperService, app, camper = null) {
    const isEdit = camper !== null;
    const title = isEdit ? 'Editar Camper' : 'Registrar Nuevo Camper';

    showModal(title, `
        <form id="camper-form">
            <div class="form-group">
                <label for="camper-id">Número de Identificación *</label>
                <input type="text" id="camper-id" name="id" value="${camper?.id || ''}" ${isEdit ? 'readonly' : ''} required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="camper-nombres">Nombres *</label>
                    <input type="text" id="camper-nombres" name="nombres" value="${camper?.nombres || ''}" required>
                </div>
                <div class="form-group">
                    <label for="camper-apellidos">Apellidos *</label>
                    <input type="text" id="camper-apellidos" name="apellidos" value="${camper?.apellidos || ''}" required>
                </div>
            </div>
            <div class="form-group">
                <label for="camper-direccion">Dirección *</label>
                <input type="text" id="camper-direccion" name="direccion" value="${camper?.direccion || ''}" required>
            </div>
            <div class="form-group">
                <label for="camper-acudiente">Acudiente *</label>
                <input type="text" id="camper-acudiente" name="acudiente" value="${camper?.acudiente || ''}" required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="camper-celular">Teléfono Celular *</label>
                    <input type="tel" id="camper-celular" name="celular" value="${camper?.telefonos?.celular || ''}" required>
                </div>
                <div class="form-group">
                    <label for="camper-fijo">Teléfono Fijo</label>
                    <input type="tel" id="camper-fijo" name="fijo" value="${camper?.telefonos?.fijo || ''}">
                </div>
            </div>
            ${isEdit ? `
                <div class="form-row">
                    <div class="form-group">
                        <label for="camper-estado">Estado</label>
                        <select id="camper-estado" name="estado">
                            ${camperService.validStates.map(s => `
                                <option value="${s}" ${camper.estado === s ? 'selected' : ''}>${s}</option>
                            `).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="camper-riesgo">Nivel de Riesgo</label>
                        <select id="camper-riesgo" name="riesgo">
                            ${camperService.riskLevels.map(r => `
                                <option value="${r}" ${camper.riesgo === r ? 'selected' : ''}>${r}</option>
                            `).join('')}
                        </select>
                    </div>
                </div>
            ` : ''}
        </form>
    `, [
        { text: 'Cancelar', class: 'btn-outline', action: () => closeModal() },
        { text: isEdit ? 'Actualizar' : 'Registrar', class: 'btn-primary', action: () => saveCamper(camperService, app, camper?.id) }
    ]);
}

function saveCamper(camperService, app, editId = null) {
    const form = document.getElementById('camper-form');
    const data = {
        id: form.id.value.trim(),
        nombres: form.nombres.value,
        apellidos: form.apellidos.value,
        direccion: form.direccion.value,
        acudiente: form.acudiente.value,
        celular: form.celular.value,
        fijo: form.fijo.value
    };

    let result;
    if (editId) {
        data.estado = form.estado?.value;
        data.riesgo = form.riesgo?.value;
        result = camperService.update(editId, data);
    } else {
        result = camperService.create(data);
    }

    if (result.success) {
        showToast(result.message, 'success');
        closeModal();
        renderCampersTab(document.getElementById('coordinator-content'), camperService, app);
    } else {
        showToast(result.errors.join(', '), 'error');
    }
}

// ==================== ROUTES TAB ====================

export function renderRoutesTab(container, routeService, app) {
    const routes = routeService.getAll();

    container.innerHTML = `
        <div class="search-bar">
            <input type="text" class="search-input" id="route-search" placeholder="Buscar ruta...">
            <button class="btn btn-primary" id="add-route-btn">+ Nueva Ruta</button>
        </div>
        <div class="table-container">
            ${routes.length > 0 ? `
                <table class="table">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Módulos</th>
                            <th>Capacidad</th>
                            <th>Inscritos</th>
                            <th>Disponibles</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${routes.map(r => {
                            const details = routeService.getWithDetails(r.id);
                            return `
                                <tr>
                                    <td>${r.nombre}</td>
                                    <td>${r.modulos.length} módulos</td>
                                    <td>${r.capacidadMaxima}</td>
                                    <td>${details.inscripciones}</td>
                                    <td>${details.cuposDisponibles}</td>
                                    <td class="table-actions">
                                        <button class="btn btn-sm btn-outline" onclick="app.viewRouteDetails('${r.id}')">Ver</button>
                                        <button class="btn btn-sm btn-danger" onclick="app.deleteRoute('${r.id}')">Eliminar</button>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            ` : `
                <div class="table-empty">
                    <p>No hay rutas registradas</p>
                    <button class="btn btn-primary" onclick="app.showRouteForm()">Crear Primera Ruta</button>
                </div>
            `}
        </div>
    `;

    document.getElementById('add-route-btn')?.addEventListener('click', () => showRouteForm(routeService, app));
}

export function showRouteForm(routeService, app) {
    showModal('Crear Nueva Ruta', `
        <form id="route-form">
            <div class="form-group">
                <label for="route-nombre">Nombre de la Ruta *</label>
                <input type="text" id="route-nombre" name="nombre" placeholder="Ej: NodeJS, Java, NetCore" required>
            </div>
                <div class="form-group">
                    <label for="route-capacidad">Capacidad Máxima</label>
                    <input type="number" id="route-capacidad" name="capacidadMaxima" value="33" min="1" max="100">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="route-sgdb-principal">SGDB Principal</label>
                        <input type="text" id="route-sgdb-principal" name="sgdbPrincipal" value="PostgreSQL" placeholder="PostgreSQL">
                    </div>
                    <div class="form-group">
                        <label for="route-sgdb-alternativo">SGDB Alternativo</label>
                        <input type="text" id="route-sgdb-alternativo" name="sgdbAlternativo" value="MySQL" placeholder="MySQL">
                    </div>
                </div>
                <p class="text-secondary mt-2">Se crearán los módulos por defecto con estos SGDB: Fundamentos, Web, Programación, BD, Backend</p>
        </form>
    `, [
        { text: 'Cancelar', class: 'btn-outline', action: () => closeModal() },
        { text: 'Crear Ruta', class: 'btn-primary', action: () => saveRoute(routeService, app) }
    ]);
}

function saveRoute(routeService, app) {
    const form = document.getElementById('route-form');
    const result = routeService.create({
        nombre: form.nombre.value,
        capacidadMaxima: parseInt(form.capacidadMaxima.value),
        sgdbPrincipal: form.sgdbPrincipal.value || 'PostgreSQL',
        sgdbAlternativo: form.sgdbAlternativo.value || 'MySQL'
    });

    if (result.success) {
        showToast(result.message, 'success');
        closeModal();
        renderRoutesTab(document.getElementById('coordinator-content'), routeService, app);
    } else {
        showToast(result.errors.join(', '), 'error');
    }
}

export function viewRouteDetails(routeService, id) {
    const route = routeService.getWithDetails(id);
    if (!route) return;

    showModal(`Ruta: ${route.nombre}`, `
        <div class="mb-3">
            <h4>Módulos</h4>
            <ul>
                ${route.modulos.map((m, i) => `
                    <li><strong>${i + 1}. ${m.nombre}</strong>
                        ${m.temas.length > 0 ? `<br><small>${m.temas.join(', ')}</small>` : ''}
                    </li>
                `).join('')}
            </ul>
        </div>
        <div class="mb-3">
            <h4>Estadísticas</h4>
            <p>Inscritos: ${route.inscripciones} / ${route.capacidadMaxima}</p>
            <p>Cupos disponibles: ${route.cuposDisponibles}</p>
        </div>
        ${route.trainers.length > 0 ? `
            <div>
                <h4>Trainers Asignados</h4>
                <ul>
                    ${route.trainers.map(t => `<li>${t.nombre}</li>`).join('')}
                </ul>
            </div>
        ` : ''}
    `, [
        { text: 'Cerrar', class: 'btn-primary', action: () => closeModal() }
    ]);
}

// ==================== ENROLLMENTS TAB ====================

export function renderEnrollmentsTab(container, enrollmentService, camperService, routeService, trainerService, app) {
    const enrollments = enrollmentService.getAll();
    const approvedCampers = camperService.getApproved();

    container.innerHTML = `
        <div class="search-bar">
            <input type="text" class="search-input" id="enrollment-search" placeholder="Buscar matrícula...">
            <button class="btn btn-primary" id="add-enrollment-btn" ${approvedCampers.length === 0 ? 'disabled' : ''}>+ Nueva Matrícula</button>
        </div>
        ${approvedCampers.length === 0 ? '<p class="text-secondary">No hay campers aprobados disponibles para matricular.</p>' : ''}
        <div class="table-container">
            ${enrollments.length > 0 ? `
                <table class="table">
                    <thead>
                        <tr>
                            <th>Camper</th>
                            <th>Ruta</th>
                            <th>Trainer</th>
                            <th>Salón</th>
                            <th>Fecha Inicio</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${enrollments.map(e => `
                            <tr>
                                <td>${e.camperNombre}</td>
                                <td>${e.routeNombre}</td>
                                <td>${e.trainerNombre}</td>
                                <td>${e.salon}</td>
                                <td>${e.fechaInicio}</td>
                                <td class="table-actions">
                                    <button class="btn btn-sm btn-danger" onclick="app.deleteEnrollment('${e.id}')">Cancelar</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : `
                <div class="table-empty">
                    <p>No hay matrículas registradas</p>
                </div>
            `}
        </div>
    `;

    document.getElementById('add-enrollment-btn')?.addEventListener('click', () => showEnrollmentForm(enrollmentService, camperService, routeService, trainerService, app));
}

function showEnrollmentForm(enrollmentService, camperService, routeService, trainerService, app) {
    const approvedCampers = camperService.getApproved();
    const routes = routeService.getAvailable();
    const trainers = trainerService.getAll();

    if (approvedCampers.length === 0) {
        showToast('No hay campers aprobados para matricular', 'warning');
        return;
    }

    showModal('Nueva Matrícula', `
        <form id="enrollment-form">
            <div class="form-group">
                <label for="enrollment-camper">Camper *</label>
                <select id="enrollment-camper" name="camperId" required>
                    <option value="">Seleccione un camper</option>
                    ${approvedCampers.map(c => `
                        <option value="${c.id}">${c.nombres} ${c.apellidos} (${c.id})</option>
                    `).join('')}
                </select>
            </div>
            <div class="form-group">
                <label for="enrollment-route">Ruta *</label>
                <select id="enrollment-route" name="routeId" required>
                    <option value="">Seleccione una ruta</option>
                    ${routes.map(r => {
                        const details = routeService.getWithDetails(r.id);
                        return `<option value="${r.id}">${r.nombre} (${details.cuposDisponibles} cupos)</option>`;
                    }).join('')}
                </select>
            </div>
            <div class="form-group">
                <label for="enrollment-trainer">Trainer *</label>
                <select id="enrollment-trainer" name="trainerId" required>
                    <option value="">Seleccione un trainer</option>
                    ${trainers.map(t => `
                        <option value="${t.id}">${t.nombres} ${t.apellidos} - ${t.especialidad}</option>
                    `).join('')}
                </select>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="enrollment-inicio">Fecha Inicio *</label>
                    <input type="date" id="enrollment-inicio" name="fechaInicio" required>
                </div>
                <div class="form-group">
                    <label for="enrollment-fin">Fecha Fin *</label>
                    <input type="date" id="enrollment-fin" name="fechaFin" required>
                </div>
            </div>
            <div class="form-group">
                <label for="enrollment-salon">Salón *</label>
                <input type="text" id="enrollment-salon" name="salon" placeholder="Ej: Apolo" required>
            </div>
        </form>
    `, [
        { text: 'Cancelar', class: 'btn-outline', action: () => closeModal() },
        { text: 'Matricular', class: 'btn-primary', action: () => saveEnrollment(enrollmentService, app) }
    ]);
}

function saveEnrollment(enrollmentService, app) {
    const form = document.getElementById('enrollment-form');
    const result = enrollmentService.create({
        camperId: form.camperId.value,
        routeId: form.routeId.value,
        trainerId: form.trainerId.value,
        fechaInicio: form.fechaInicio.value,
        fechaFin: form.fechaFin.value,
        salon: form.salon.value
    });

    if (result.success) {
        showToast(result.message, 'success');
        closeModal();
        renderEnrollmentsTab(document.getElementById('coordinator-content'), enrollmentService, app.camperService, app.routeService, app.trainerService, app);
    } else {
        showToast(result.errors.join(', '), 'error');
    }
}

// ==================== INITIAL GRADES TAB ====================

export function renderInitialGradesTab(container, camperService, app) {
    const campers = camperService.getByEstado('Inscrito');

    container.innerHTML = `
        <div class="mb-3">
            <h3>Registrar Nota de Examen Inicial</h3>
            <p class="text-secondary">Solo campers en estado "Inscrito" pueden recibir nota inicial.</p>
        </div>
        ${campers.length > 0 ? `
            <div class="table-container">
                <table class="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Nota Teórica</th>
                            <th>Nota Práctica</th>
                            <th>Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${campers.map(c => `
                            <tr id="initial-grade-row-${c.id}">
                                <td>${c.id}</td>
                                <td>${c.nombres} ${c.apellidos}</td>
                                <td><input type="number" class="search-input" id="teorica-${c.id}" min="0" max="100" placeholder="0-100" style="width:100px"></td>
                                <td><input type="number" class="search-input" id="practica-${c.id}" min="0" max="100" placeholder="0-100" style="width:100px"></td>
                                <td><button class="btn btn-sm btn-primary" onclick="app.saveInitialGrade('${c.id}')">Registrar</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        ` : `
            <div class="table-empty">
                <p>No hay campers pendientes de examen inicial</p>
            </div>
        `}
    `;
}

// ==================== REPORTS TAB ====================

export function renderReportsTab(container, camperService, trainerService, routeService, gradeService) {
    const camperStats = camperService.getStatistics();
    const trainerStats = trainerService.getStatistics();
    const routeStats = routeService.getStatistics();
    const gradeStats = gradeService.getStatistics();
    const highRiskCampers = camperService.getHighRisk();

    container.innerHTML = `
        <div class="card-grid mb-3">
            ${UI.createStatCard(camperStats.total, 'Total Campers')}
            ${UI.createStatCard(trainerStats.total, 'Total Trainers')}
            ${UI.createStatCard(routeStats.total, 'Rutas Activas')}
            ${UI.createStatCard(gradeStats.porcentajeAprobacion + '%', '% Aprobación')}
        </div>
        
        <div class="form-row">
            <div class="card">
                <h4>Campers por Estado</h4>
                <ul>
                    ${Object.entries(camperStats.porEstado).map(([estado, count]) => `
                        <li>${estado}: <strong>${count}</strong></li>
                    `).join('')}
                </ul>
            </div>
            <div class="card">
                <h4>Campers en Riesgo Alto</h4>
                ${highRiskCampers.length > 0 ? `
                    <ul>
                        ${highRiskCampers.slice(0, 5).map(c => `
                            <li>${c.nombres} ${c.apellidos}</li>
                        `).join('')}
                        ${highRiskCampers.length > 5 ? `<li>...y ${highRiskCampers.length - 5} más</li>` : ''}
                    </ul>
                ` : '<p>No hay campers en riesgo alto</p>'}
            </div>
        </div>
    `;
}

// ==================== EXPORT ====================

export const CoordinatorComponents = {
    renderCampersTab,
    showCamperForm,
    renderRoutesTab,
    showRouteForm,
    viewRouteDetails,
    renderEnrollmentsTab,
    renderInitialGradesTab,
    renderReportsTab
};

export default CoordinatorComponents;