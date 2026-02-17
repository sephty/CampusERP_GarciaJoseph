/**
 * CampusComponents - Components for the Campus section
 */
import { UI, getStatusBadgeClass } from './UIComponents.js';

// ==================== DASHBOARD TAB ====================

export function renderDashboardTab(container, camperService, trainerService, routeService, gradeService) {
    const camperStats = camperService.getStatistics();
    const trainerStats = trainerService.getStatistics();
    const routeStats = routeService.getStatistics();
    const gradeStats = gradeService.getStatistics();

    container.innerHTML = `
        <div class="card-grid">
            ${UI.createStatCard(camperStats.total, 'Total Campers')}
            ${UI.createStatCard(trainerStats.total, 'Total Trainers')}
            ${UI.createStatCard(routeStats.total, 'Rutas Activas')}
            ${UI.createStatCard(camperStats.altoRiesgo, 'Campers en Riesgo')}
        </div>

        <div class="form-row mt-3">
            <div class="card">
                <h4>Distribución por Estado</h4>
                <div class="table-container">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Estado</th>
                                <th>Cantidad</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${Object.entries(camperStats.porEstado).map(([estado, count]) => `
                                <tr>
                                    <td>${estado}</td>
                                    <td>${count}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="card">
                <h4>Estadísticas de Notas</h4>
                <div class="table-container">
                    <table class="table">
                        <tbody>
                            <tr><td>Total Notas</td><td>${gradeStats.total}</td></tr>
                            <tr><td>Aprobados</td><td>${gradeStats.aprobados}</td></tr>
                            <tr><td>Reprobados</td><td>${gradeStats.reprobados}</td></tr>
                            <tr><td>Promedio General</td><td>${gradeStats.promedioGeneral}</td></tr>
                            <tr><td>% Aprobación</td><td>${gradeStats.porcentajeAprobacion}%</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

// ==================== ALL CAMPERS TAB ====================

export function renderAllCampersTab(container, camperService) {
    const campers = camperService.getAll();

    container.innerHTML = `
        <div class="search-bar">
            <input type="text" class="search-input" id="all-camper-search" placeholder="Buscar camper...">
            <select class="filter-select" id="all-camper-filter">
                <option value="">Todos los estados</option>
                ${camperService.validStates.map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
        </div>
        <div class="table-container">
            ${campers.length > 0 ? `
                <table class="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre Completo</th>
                            <th>Estado</th>
                            <th>Riesgo</th>
                            <th>Teléfono</th>
                            <th>Acudiente</th>
                        </tr>
                    </thead>
                    <tbody id="all-campers-tbody">
                        ${campers.map(c => `
                            <tr>
                                <td>${c.id}</td>
                                <td>${c.nombres} ${c.apellidos}</td>
                                <td><span class="badge ${getStatusBadgeClass(c.estado)}">${c.estado}</span></td>
                                <td><span class="badge ${c.riesgo === 'Alto' ? 'badge-danger' : 'badge-success'}">${c.riesgo}</span></td>
                                <td>${c.telefonos?.celular || '-'}</td>
                                <td>${c.acudiente}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : `
                <div class="table-empty">
                    <p>No hay campers registrados</p>
                </div>
            `}
        </div>
    `;

    document.getElementById('all-camper-search')?.addEventListener('input', (e) => {
        const filtered = camperService.search(e.target.value);
        updateAllCampersTable(filtered);
    });

    document.getElementById('all-camper-filter')?.addEventListener('change', (e) => {
        const filtered = e.target.value ? camperService.getByEstado(e.target.value) : camperService.getAll();
        updateAllCampersTable(filtered);
    });
}

function updateAllCampersTable(campers) {
    const tbody = document.getElementById('all-campers-tbody');
    if (!tbody) return;

    tbody.innerHTML = campers.map(c => `
        <tr>
            <td>${c.id}</td>
            <td>${c.nombres} ${c.apellidos}</td>
            <td><span class="badge ${getStatusBadgeClass(c.estado)}">${c.estado}</span></td>
            <td><span class="badge ${c.riesgo === 'Alto' ? 'badge-danger' : 'badge-success'}">${c.riesgo}</span></td>
            <td>${c.telefonos?.celular || '-'}</td>
            <td>${c.acudiente}</td>
        </tr>
    `).join('');
}

// ==================== ALL TRAINERS TAB ====================

export function renderAllTrainersTab(container, trainerService) {
    const trainers = trainerService.getAll();

    container.innerHTML = `
        <div class="search-bar">
            <input type="text" class="search-input" id="all-trainer-search" placeholder="Buscar trainer...">
        </div>
        <div class="table-container">
            ${trainers.length > 0 ? `
                <table class="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre Completo</th>
                            <th>Especialidad</th>
                            <th>Rutas Asignadas</th>
                        </tr>
                    </thead>
                    <tbody id="all-trainers-tbody">
                        ${trainers.map(t => `
                            <tr>
                                <td>${t.id}</td>
                                <td>${t.nombres} ${t.apellidos}</td>
                                <td>${t.especialidad}</td>
                                <td>${t.rutasAsignadas?.length || 0}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : `
                <div class="table-empty">
                    <p>No hay trainers registrados</p>
                </div>
            `}
        </div>
    `;

    document.getElementById('all-trainer-search')?.addEventListener('input', (e) => {
        const filtered = trainerService.search(e.target.value);
        updateAllTrainersTable(filtered);
    });
}

function updateAllTrainersTable(trainers) {
    const tbody = document.getElementById('all-trainers-tbody');
    if (!tbody) return;

    tbody.innerHTML = trainers.map(t => `
        <tr>
            <td>${t.id}</td>
            <td>${t.nombres} ${t.apellidos}</td>
            <td>${t.especialidad}</td>
            <td>${t.rutasAsignadas?.length || 0}</td>
        </tr>
    `).join('');
}

// ==================== ALL ROUTES TAB ====================

export function renderAllRoutesTab(container, routeService) {
    const routes = routeService.getAll();

    container.innerHTML = `
        <div class="card-grid">
            ${routes.map(route => {
                const details = routeService.getWithDetails(route.id);
                return `
                    <div class="card">
                        <h3>${route.nombre}</h3>
                        <p><strong>Módulos:</strong> ${route.modulos.length}</p>
                        <p><strong>Capacidad:</strong> ${route.capacidadMaxima}</p>
                        <p><strong>Inscritos:</strong> ${details.inscripciones}</p>
                        <p><strong>Disponibles:</strong> ${details.cuposDisponibles}</p>
                        ${details.cuposDisponibles === 0 ? '<span class="badge badge-warning">Llena</span>' : '<span class="badge badge-success">Disponible</span>'}
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// ==================== EXPORT ====================

export const CampusComponents = {
    renderDashboardTab,
    renderAllCampersTab,
    renderAllTrainersTab,
    renderAllRoutesTab
};

export default CampusComponents;