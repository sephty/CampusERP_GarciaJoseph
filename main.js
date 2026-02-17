// CampusLands ERP - Controlador principal de la aplicación

import store from './data/store.js';
import { AuthService } from './auth/auth.js';
import { CamperService } from './servicios/campistas_servicio.js';
import { TrainerService } from './servicios/entrenadores_servicio.js';
import { RouteService } from './servicios/rutas_servicio.js';
import { EnrollmentService } from './servicios/matriculas_servicio.js';
import { GradeService } from './servicios/notas_servicio.js';
import { showToast } from './web/components/UIComponents.js';
import CoordinatorComponents from './web/components/CoordinatorComponents.js';
import TrainerComponents from './web/components/TrainerComponents.js';
import CampusComponents from './web/components/CampusComponents.js';

class App {
    constructor() {
        this.store = store.init();
        this.authService = new AuthService(this.store);
        this.camperService = new CamperService(this.store);
        this.trainerService = new TrainerService(this.store);
        this.routeService = new RouteService(this.store);
        this.enrollmentService = new EnrollmentService(this.store);
        this.gradeService = new GradeService(this.store);
        this.navbar = document.getElementById('navbar');
        this.loginSection = document.getElementById('login-section');
        this.coordinatorSection = document.getElementById('coordinator-section');
        this.trainerSection = document.getElementById('trainer-section');
        this.campusSection = document.getElementById('campus-section');
        this.modal = document.getElementById('modal');
        this.currentSection = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkSession();
    }

    bindEvents() {
        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
        document.querySelectorAll('.nav-btn[data-section]').forEach(btn => {
            btn.addEventListener('click', (e) => this.navigateTo(e.target.dataset.section));
        });
        document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());
        document.querySelectorAll('.tabs').forEach(tabContainer => {
            tabContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('tab-btn')) this.switchTab(e.target.dataset.tab);
            });
        });
        document.getElementById('modal-close').addEventListener('click', () => this.modal.classList.add('hidden'));
        this.modal.addEventListener('click', (e) => { if (e.target === this.modal) this.modal.classList.add('hidden'); });
    }

    checkSession() {
        const session = this.authService.getSession();
        session ? this.showApp(session) : this.showLogin();
    }

    handleLogin(e) {
        e.preventDefault();
        const result = this.authService.login(
            document.getElementById('role').value,
            document.getElementById('password').value
        );
        const errorDiv = document.getElementById('login-error');
        if (result.success) {
            errorDiv.classList.add('hidden');
            showToast(result.message, 'success');
            this.showApp(result.session);
        } else {
            errorDiv.textContent = result.message;
            errorDiv.classList.remove('hidden');
        }
    }

    handleLogout() {
        this.authService.logout();
        showToast('Sesión cerrada', 'info');
        this.showLogin();
    }

    showLogin() {
        this.navbar.classList.add('hidden');
        this.loginSection.classList.remove('hidden');
        this.coordinatorSection.classList.add('hidden');
        this.trainerSection.classList.add('hidden');
        this.campusSection.classList.add('hidden');
        document.getElementById('login-form').reset();
    }

    showApp(session) {
        this.navbar.classList.remove('hidden');
        this.loginSection.classList.add('hidden');
        const map = { 'coordinador': 'coordinator', 'trainer': 'trainer', 'camper': 'campus' };
        this.navigateTo(map[session.role] || 'campus');
    }

    navigateTo(section) {
        this.coordinatorSection.classList.add('hidden');
        this.trainerSection.classList.add('hidden');
        this.campusSection.classList.add('hidden');
        this.currentSection = section;
        this[`${section}Section`].classList.remove('hidden');
        this[`render${section.charAt(0).toUpperCase() + section.slice(1)}Content`](section === 'coordinator' ? 'campers' : section === 'trainer' ? 'trainers' : 'dashboard');
    }

    switchTab(tab) {
        document.querySelector(`#${this.currentSection}-section .tabs`).querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });
        this[`render${this.currentSection.charAt(0).toUpperCase() + this.currentSection.slice(1)}Content`](tab);
    }

    renderCoordinatorContent(tab) {
        const container = document.getElementById('coordinator-content');
        const actions = { campers: () => CoordinatorComponents.renderCampersTab(container, this.camperService, this), routes: () => CoordinatorComponents.renderRoutesTab(container, this.routeService, this), enrollments: () => CoordinatorComponents.renderEnrollmentsTab(container, this.enrollmentService, this.camperService, this.routeService, this.trainerService, this), grades: () => CoordinatorComponents.renderInitialGradesTab(container, this.camperService, this), reports: () => CoordinatorComponents.renderReportsTab(container, this.camperService, this.trainerService, this.routeService, this.gradeService) };
        actions[tab]?.();
    }

    renderTrainerContent(tab) {
        const container = document.getElementById('trainer-content');
        const actions = {
            trainers: () => TrainerComponents.renderTrainersTab(container, this.trainerService, this),
            'my-routes': () => TrainerComponents.renderMyRoutesTab(container, this.routeService, this.enrollmentService),
            'module-grades': () => TrainerComponents.renderModuleGradesTab(container, this.enrollmentService, this.gradeService, this.routeService, this.camperService, this)
        };
        actions[tab]?.();
    }

    renderCampusContent(tab) {
        const container = document.getElementById('campus-content');
        const actions = { dashboard: () => CampusComponents.renderDashboardTab(container, this.camperService, this.trainerService, this.routeService, this.gradeService), 'all-campers': () => CampusComponents.renderAllCampersTab(container, this.camperService), 'all-trainers': () => CampusComponents.renderAllTrainersTab(container, this.trainerService), 'all-routes': () => CampusComponents.renderAllRoutesTab(container, this.routeService) };
        actions[tab]?.();
    }

    showCamperForm() { CoordinatorComponents.showCamperForm(this.camperService, this); }
    editCamper(id) { CoordinatorComponents.showCamperForm(this.camperService, this, this.camperService.getById(id)); }
    deleteCamper(id) { if (confirm('¿Eliminar camper?')) { const r = this.camperService.delete(id); showToast(r.message, r.success ? 'success' : 'error'); if (r.success) this.renderCoordinatorContent('campers'); } }
    saveInitialGrade(id) { const t = parseFloat(document.getElementById(`teorica-${id}`).value), p = parseFloat(document.getElementById(`practica-${id}`).value); if (isNaN(t) || isNaN(p)) { showToast('Ingrese ambas notas', 'error'); return; } const r = this.camperService.registerInitialGrade(id, t, p); showToast(r.message, r.data?.aprobado ? 'success' : 'warning'); this.renderCoordinatorContent('grades'); }
    showRouteForm() { CoordinatorComponents.showRouteForm(this.routeService, this); }
    viewRouteDetails(id) { CoordinatorComponents.viewRouteDetails(this.routeService, id); }
    deleteRoute(id) { if (confirm('¿Eliminar ruta?')) { const r = this.routeService.delete(id); showToast(r.message, r.success ? 'success' : 'error'); if (r.success) this.renderCoordinatorContent('routes'); } }
    deleteEnrollment(id) { if (confirm('¿Cancelar matrícula?')) { const r = this.enrollmentService.delete(id); showToast(r.message, r.success ? 'success' : 'error'); if (r.success) this.renderCoordinatorContent('enrollments'); } }
    showTrainerForm() { TrainerComponents.showTrainerForm(this.trainerService, this); }
    editTrainer(id) { TrainerComponents.showTrainerForm(this.trainerService, this, this.trainerService.getById(id)); }
    deleteTrainer(id) { if (confirm('¿Eliminar trainer?')) { const r = this.trainerService.delete(id); showToast(r.message, r.success ? 'success' : 'error'); if (r.success) this.renderTrainerContent('trainers'); } }
    showGradeForm(id) { TrainerComponents.showGradeForm(this.enrollmentService, this.gradeService, this.routeService, this, id); }
}

document.addEventListener('DOMContentLoaded', () => { window.app = new App(); });