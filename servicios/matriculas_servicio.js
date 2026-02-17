/**
 * EnrollmentService - Service class for Enrollment CRUD operations
 * Handles all data operations for student enrollments
 */
class EnrollmentService {
    constructor(store) {
        this.store = store;
        this.collection = 'enrollments';
        this.maxCapacity = 33;
    }

    /**
     * Get all enrollments
     * @returns {Array} Array of enrollments
     */
    getAll() {
        return this.store.getAll(this.collection);
    }

    /**
     * Get enrollment by ID
     * @param {string} id - Enrollment ID
     * @returns {Object|null} Enrollment or null
     */
    getById(id) {
        return this.store.getById(this.collection, id);
    }

    /**
     * Create a new enrollment
     * @param {Object} data - Enrollment data
     * @returns {Object} Result with success status
     */
    create(data) {
        // Validate required fields
        const validation = this.validate(data);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        const { camperId, routeId, trainerId, fechaInicio, fechaFin, salon } = data;

        // Get camper
        const camper = this.store.getById('campers', camperId);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        // Check camper state
        if (camper.estado !== 'Aprobado') {
            return { 
                success: false, 
                errors: ['El camper debe estar en estado "Aprobado" para matricularse'] 
            };
        }

        // Check if camper already enrolled
        const existingEnrollment = this.store.findOne(this.collection, e => e.camperId === camperId);
        if (existingEnrollment) {
            return { 
                success: false, 
                errors: ['El camper ya tiene una matrícula activa'] 
            };
        }

        // Get route
        const route = this.store.getById('routes', routeId);
        if (!route) {
            return { success: false, errors: ['Ruta no encontrada'] };
        }

        // Check route capacity
        const routeEnrollments = this.store.find(this.collection, e => e.routeId === routeId);
        if (routeEnrollments.length >= route.capacidadMaxima) {
            return { 
                success: false, 
                errors: ['La ruta ha alcanzado su capacidad máxima'] 
            };
        }

        // Get trainer
        const trainer = this.store.getById('trainers', trainerId);
        if (!trainer) {
            return { success: false, errors: ['Trainer no encontrado'] };
        }

        // Check salon capacity
        const salonEnrollments = this.store.find(this.collection, e => 
            e.salon.toLowerCase() === salon.toLowerCase().trim()
        );
        if (salonEnrollments.length >= this.maxCapacity) {
            return { 
                success: false, 
                errors: ['El salón ha alcanzado su capacidad máxima de 33 estudiantes'] 
            };
        }

        // Create enrollment
        const enrollment = {
            id: Date.now().toString(),
            camperId: camper.id,
            camperNombre: `${camper.nombres} ${camper.apellidos}`,
            routeId: route.id,
            routeNombre: route.nombre,
            trainerId: trainer.id,
            trainerNombre: `${trainer.nombres} ${trainer.apellidos}`,
            fechaInicio: fechaInicio,
            fechaFin: fechaFin,
            salon: salon.trim(),
            estado: 'Activo',
            createdAt: new Date().toISOString()
        };

        this.store.create(this.collection, enrollment);

        // Update camper state
        this.store.update('campers', camperId, { estado: 'Cursando' });

        // Assign route to trainer if not already assigned
        if (!trainer.rutasAsignadas.includes(routeId)) {
            const updatedRoutes = [...trainer.rutasAsignadas, routeId];
            this.store.update('trainers', trainerId, { rutasAsignadas: updatedRoutes });
        }

        return { 
            success: true, 
            data: enrollment,
            message: 'Matrícula registrada exitosamente'
        };
    }

    /**
     * Update an existing enrollment
     * @param {string} id - Enrollment ID
     * @param {Object} updates - Fields to update
     * @returns {Object} Result with success status
     */
    update(id, updates) {
        const enrollment = this.getById(id);
        if (!enrollment) {
            return { success: false, errors: ['Matrícula no encontrada'] };
        }

        // Apply updates
        const updatedEnrollment = this.store.update(this.collection, id, {
            ...updates,
            updatedAt: new Date().toISOString()
        });

        return { 
            success: true, 
            data: updatedEnrollment,
            message: 'Matrícula actualizada exitosamente'
        };
    }

    /**
     * Delete/Cancel an enrollment
     * @param {string} id - Enrollment ID
     * @returns {Object} Result with success status
     */
    delete(id) {
        const enrollment = this.getById(id);
        if (!enrollment) {
            return { success: false, errors: ['Matrícula no encontrada'] };
        }

        // Update camper state
        const camper = this.store.getById('campers', enrollment.camperId);
        if (camper) {
            this.store.update('campers', enrollment.camperId, { estado: 'Retirado' });
        }

        this.store.delete(this.collection, id);
        
        return { 
            success: true, 
            message: 'Matrícula cancelada exitosamente' 
        };
    }

    /**
     * Get enrollments by camper ID
     * @param {string} camperId - Camper ID
     * @returns {Array} Enrollments for the camper
     */
    getByCamper(camperId) {
        return this.store.find(this.collection, e => e.camperId === camperId);
    }

    /**
     * Get enrollments by route ID
     * @param {string} routeId - Route ID
     * @returns {Array} Enrollments for the route
     */
    getByRoute(routeId) {
        return this.store.find(this.collection, e => e.routeId === routeId);
    }

    /**
     * Get enrollments by trainer ID
     * @param {string} trainerId - Trainer ID
     * @returns {Array} Enrollments for the trainer
     */
    getByTrainer(trainerId) {
        return this.store.find(this.collection, e => e.trainerId === trainerId);
    }

    /**
     * Get enrollments by salon
     * @param {string} salon - Salon name
     * @returns {Array} Enrollments in the salon
     */
    getBySalon(salon) {
        return this.store.find(this.collection, e => 
            e.salon.toLowerCase() === salon.toLowerCase()
        );
    }

    /**
     * Get enrollment with full details
     * @param {string} id - Enrollment ID
     * @returns {Object|null} Enrollment with details
     */
    getWithDetails(id) {
        const enrollment = this.getById(id);
        if (!enrollment) return null;

        const camper = this.store.getById('campers', enrollment.camperId);
        const route = this.store.getById('routes', enrollment.routeId);
        const trainer = this.store.getById('trainers', enrollment.trainerId);
        const grades = this.store.find('grades', g => g.enrollmentId === id);

        return {
            ...enrollment,
            camperDetalle: camper,
            routeDetalle: route,
            trainerDetalle: trainer,
            notas: grades
        };
    }

    /**
     * Get group enrollments by route
     * @returns {Object} Enrollments grouped by route
     */
    getGroupedByRoute() {
        const routes = this.store.getAll('routes');
        const result = {};

        routes.forEach(route => {
            result[route.nombre] = this.getByRoute(route.id).map(e => ({
                camper: e.camperNombre,
                trainer: e.trainerNombre,
                salon: e.salon,
                fechaInicio: e.fechaInicio,
                fechaFin: e.fechaFin
            }));
        });

        return result;
    }

    /**
     * Get group enrollments by trainer
     * @returns {Object} Enrollments grouped by trainer
     */
    getGroupedByTrainer() {
        const trainers = this.store.getAll('trainers');
        const result = {};

        trainers.forEach(trainer => {
            const enrollments = this.getByTrainer(trainer.id);
            if (enrollments.length > 0) {
                result[`${trainer.nombres} ${trainer.apellidos}`] = enrollments.map(e => ({
                    camper: e.camperNombre,
                    ruta: e.routeNombre,
                    salon: e.salon
                }));
            }
        });

        return result;
    }

    /**
     * Search enrollments
     * @param {string} query - Search query
     * @returns {Array} Matching enrollments
     */
    search(query) {
        const q = query.toLowerCase().trim();
        return this.store.find(this.collection, e => 
            e.camperNombre.toLowerCase().includes(q) ||
            e.routeNombre.toLowerCase().includes(q) ||
            e.trainerNombre.toLowerCase().includes(q) ||
            e.salon.toLowerCase().includes(q)
        );
    }

    /**
     * Validate enrollment data
     * @param {Object} data - Data to validate
     * @returns {Object} Validation result
     */
    validate(data) {
        const errors = [];

        if (!data.camperId || data.camperId.trim() === '') {
            errors.push('El camper es obligatorio');
        }

        if (!data.routeId || data.routeId.trim() === '') {
            errors.push('La ruta es obligatoria');
        }

        if (!data.trainerId || data.trainerId.trim() === '') {
            errors.push('El trainer es obligatorio');
        }

        if (!data.fechaInicio || data.fechaInicio.trim() === '') {
            errors.push('La fecha de inicio es obligatoria');
        }

        if (!data.fechaFin || data.fechaFin.trim() === '') {
            errors.push('La fecha de finalización es obligatoria');
        }

        if (!data.salon || data.salon.trim() === '') {
            errors.push('El salón es obligatorio');
        }

        // Validate date order
        if (data.fechaInicio && data.fechaFin) {
            const inicio = new Date(data.fechaInicio);
            const fin = new Date(data.fechaFin);
            if (fin < inicio) {
                errors.push('La fecha de finalización debe ser posterior a la fecha de inicio');
            }
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Get statistics about enrollments
     * @returns {Object} Statistics object
     */
    getStatistics() {
        const enrollments = this.getAll();
        const routes = this.store.getAll('routes');
        const trainers = this.store.getAll('trainers');

        // Get salon usage
        const salones = {};
        enrollments.forEach(e => {
            salones[e.salon] = (salones[e.salon] || 0) + 1;
        });

        return {
            total: enrollments.length,
            porRuta: routes.map(r => ({
                nombre: r.nombre,
                inscritos: enrollments.filter(e => e.routeId === r.id).length,
                capacidad: r.capacidadMaxima
            })),
            porTrainer: trainers.map(t => ({
                nombre: `${t.nombres} ${t.apellidos}`,
                estudiantes: enrollments.filter(e => e.trainerId === t.id).length
            })),
            salones: Object.entries(salones).map(([nombre, cantidad]) => ({
                nombre,
                cantidad,
                disponible: this.maxCapacity - cantidad
            }))
        };
    }
}

// Export for ES6 modules
export { EnrollmentService };
export default EnrollmentService;