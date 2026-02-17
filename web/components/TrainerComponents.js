// TrainerComponents - Componentes para la sección de trainers
import { showModal, closeModal, showToast, getStatusBadgeClass } from './UIComponents.js';

// ==================== TRAINERS TAB ====================

export function renderTrainersTab(container, trainerService, app) {
    const trainers = trainerService.getAll();

    container.innerHTML = `
        <div class="search-bar">
            <input type="text" class="search-input" id="trainer-search" placeholder="Buscar trainer...">
            <button class="btn btn-primary" id="add-trainer-btn">+ Nuevo Trainer</button>
        </div>
        <div class="table-container">
            ${trainers.length > 0 ? `
                <table class="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Especialidad</th>
                            <th>Rutas Asignadas</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${trainers.map(t => `
                            <tr>
                                <td>${t.id}</td>
                                <td>${t.nombres} ${t.apellidos}</td>
                                <td>${t.especialidad}</td>
                                <td>${t.rutasAsignadas?.length || 0}</td>
                                <td class="table-actions">
                                    <button class="btn btn-sm btn-outline" onclick="app.editTrainer('${t.id}')">Editar</button>
                                    <button class="btn btn-sm btn-danger" onclick="app.deleteTrainer('${t.id}')">Eliminar</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : `
                <div class="table-empty">
                    <p>No hay trainers registrados</p>
                    <button class="btn btn-primary" onclick="app.showTrainerForm()">Registrar Primer Trainer</button>
                </div>
            `}
        </div>
    `;

    document.getElementById('add-trainer-btn')?.addEventListener('click', () => showTrainerForm(trainerService, app));
}

export function showTrainerForm(trainerService, app, trainer = null) {
    const isEdit = trainer !== null;
    const title = isEdit ? 'Editar Trainer' : 'Registrar Nuevo Trainer';

    showModal(title, `
        <form id="trainer-form">
            <div class="form-group">
                <label for="trainer-id">ID *</label>
                <input type="text" id="trainer-id" name="id" value="${trainer?.id || ''}" ${isEdit ? 'readonly' : ''} required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="trainer-nombres">Nombres *</label>
                    <input type="text" id="trainer-nombres" name="nombres" value="${trainer?.nombres || ''}" required>
                </div>
                <div class="form-group">
                    <label for="trainer-apellidos">Apellidos *</label>
                    <input type="text" id="trainer-apellidos" name="apellidos" value="${trainer?.apellidos || ''}" required>
                </div>
            </div>
            <div class="form-group">
                <label for="trainer-especialidad">Especialidad *</label>
                <input type="text" id="trainer-especialidad" name="especialidad" value="${trainer?.especialidad || ''}" placeholder="Ej: NodeJS, Java, Python" required>
            </div>
        </form>
    `, [
        { text: 'Cancelar', class: 'btn-outline', action: () => closeModal() },
        { text: isEdit ? 'Actualizar' : 'Registrar', class: 'btn-primary', action: () => saveTrainer(trainerService, app, trainer?.id) }
    ]);
}

function saveTrainer(trainerService, app, editId = null) {
    const form = document.getElementById('trainer-form');
    const data = {
        id: form.id.value.trim(),
        nombres: form.nombres.value,
        apellidos: form.apellidos.value,
        especialidad: form.especialidad.value
    };

    let result;
    if (editId) {
        result = trainerService.update(editId, data);
    } else {
        result = trainerService.create(data);
    }

    if (result.success) {
        showToast(result.message, 'success');
        closeModal();
        renderTrainersTab(document.getElementById('trainer-content'), trainerService, app);
    } else {
        showToast(result.errors.join(', '), 'error');
    }
}

// ==================== MY ROUTES TAB ====================

export function renderMyRoutesTab(container, routeService, enrollmentService) {
    const routes = routeService.getAll();
    const enrollments = enrollmentService.getAll();

    container.innerHTML = `
        <div class="card-grid">
            ${routes.map(route => {
                const routeEnrollments = enrollments.filter(e => e.routeId === route.id);
                return `
                    <div class="card">
                        <h3>${route.nombre}</h3>
                        <p><strong>Módulos:</strong> ${route.modulos.length}</p>
                        <p><strong>Estudiantes:</strong> ${routeEnrollments.length}</p>
                        <p><strong>Capacidad:</strong> ${route.capacidadMaxima}</p>
                        ${routeEnrollments.length > 0 ? `
                            <details>
                                <summary>Ver estudiantes</summary>
                                <ul>
                                    ${routeEnrollments.map(e => `<li>${e.camperNombre} - Salón: ${e.salon}</li>`).join('')}
                                </ul>
                            </details>
                        ` : ''}
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// ==================== MODULE GRADES TAB ====================

export function renderModuleGradesTab(container, enrollmentService, gradeService, routeService, camperService, app) {
    const enrollments = enrollmentService.getAll();

    container.innerHTML = `
        <div class="mb-3">
            <h3>Registrar Notas de Módulo</h3>
            <p class="text-secondary">Seleccione un camper matriculado para registrar sus notas.</p>
        </div>
        <div class="search-bar">
            <input type="text" class="search-input" id="grade-camper-search" placeholder="Buscar camper...">
            <button class="btn btn-primary" id="add-grade-btn">+ Registrar Nota</button>
        </div>
        <div class="table-container">
            ${enrollments.length > 0 ? `
                <table class="table">
                    <thead>
                        <tr>
                            <th>Camper</th>
                            <th>Ruta</th>
                            <th>Módulos Aprobados</th>
                            <th>Riesgo</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${enrollments.map(e => {
                            const grades = gradeService.getByCamper(e.camperId);
                            const camper = camperService.getById(e.camperId);
                            const approved = grades.filter(g => g.aprobado).length;
                            return `
                                <tr style="cursor:pointer" onclick="app.showGradeForm('${e.camperId}')">
                                    <td>${e.camperNombre}</td>
                                    <td>${e.routeNombre}</td>
                                    <td>${approved}/${grades.length}</td>
                                    <td><span class="badge ${camper?.riesgo === 'Alto' ? 'badge-danger' : 'badge-success'}">${camper?.riesgo || 'Bajo'}</span></td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            ` : `
                <div class="table-empty">
                    <p>No hay campers matriculados</p>
                </div>
            `}
        </div>
    `;

    document.getElementById('add-grade-btn')?.addEventListener('click', () => showGradeForm(enrollmentService, gradeService, routeService, app));
}

export function showGradeForm(enrollmentService, gradeService, routeService, app, camperId = null) {
    const enrollments = enrollmentService.getAll();
    const routes = routeService.getAll();

    showModal('Registrar Nota de Módulo', `
        <form id="grade-form">
            <div class="form-group">
                <label for="grade-camper">Camper *</label>
                <select id="grade-camper" name="camperId" required>
                    <option value="">Seleccione un camper</option>
                    ${enrollments.map(e => `
                        <option value="${e.camperId}" ${camperId === e.camperId ? 'selected' : ''}>${e.camperNombre}</option>
                    `).join('')}
                </select>
            </div>
            <div class="form-group">
                <label for="grade-modulo">Módulo *</label>
                <select id="grade-modulo" name="moduloNombre" required>
                    <option value="">Primero seleccione un camper</option>
                </select>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="grade-teorica">Nota Teórica (30%) *</label>
                    <input type="number" id="grade-teorica" name="notaTeorica" min="0" max="100" step="0.1" required>
                </div>
                <div class="form-group">
                    <label for="grade-practica">Nota Práctica (60%) *</label>
                    <input type="number" id="grade-practica" name="notaPractica" min="0" max="100" step="0.1" required>
                </div>
            </div>
            <div class="form-group">
                <label for="grade-quizes">Quizes y Trabajos (10%) *</label>
                <input type="number" id="grade-quizes" name="quizes" min="0" max="100" step="0.1" required>
            </div>
        </form>
    `, [
        { text: 'Cancelar', class: 'btn-outline', action: () => closeModal() },
        { text: 'Registrar Nota', class: 'btn-primary', action: () => saveGrade(gradeService, app) }
    ]);

    // Update modules when camper is selected
    document.getElementById('grade-camper').addEventListener('change', (e) => {
        const selectedCamperId = e.target.value;
        const enrollment = enrollments.find(en => en.camperId === selectedCamperId);
        const moduleSelect = document.getElementById('grade-modulo');
        
        if (enrollment) {
            const route = routes.find(r => r.id === enrollment.routeId);
            if (route) {
                moduleSelect.innerHTML = `
                    <option value="">Seleccione un módulo</option>
                    ${route.modulos.map(m => `<option value="${m.nombre}">${m.nombre}</option>`).join('')}
                `;
            }
        }
    });

    // Trigger change if camperId is pre-selected
    if (camperId) {
        document.getElementById('grade-camper').dispatchEvent(new Event('change'));
    }
}

function saveGrade(gradeService, app) {
    const form = document.getElementById('grade-form');
    const result = gradeService.create({
        camperId: form.camperId.value,
        moduloNombre: form.moduloNombre.value,
        notaTeorica: parseFloat(form.notaTeorica.value),
        notaPractica: parseFloat(form.notaPractica.value),
        quizes: parseFloat(form.quizes.value)
    });

    if (result.success) {
        showToast(result.message, result.data.aprobado ? 'success' : 'warning');
        closeModal();
        renderModuleGradesTab(
            document.getElementById('trainer-content'),
            app.enrollmentService,
            gradeService,
            app.routeService,
            app.camperService,
            app
        );
    } else {
        showToast(result.errors.join(', '), 'error');
    }
}

// ==================== EXPORT ====================

export const TrainerComponents = {
    renderTrainersTab,
    showTrainerForm,
    renderMyRoutesTab,
    renderModuleGradesTab,
    showGradeForm
};

export default TrainerComponents;