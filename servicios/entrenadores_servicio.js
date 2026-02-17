/**
 * TrainerService - Service class for Trainer CRUD operations
 * Handles all data operations for trainers (instructors)
 */
class TrainerService {
    constructor(store) {
        this.store = store;
        this.collection = 'trainers';
    }

    /**
     * Get all trainers
     * @returns {Array} Array of trainers
     */
    getAll() {
        return this.store.getAll(this.collection);
    }

    /**
     * Get trainer by ID
     * @param {string} id - Trainer ID
     * @returns {Object|null} Trainer or null
     */
    getById(id) {
        return this.store.getById(this.collection, id);
    }

    /**
     * Create a new trainer
     * @param {Object} data - Trainer data
     * @returns {Object} Result with success status
     */
    create(data) {
        // Validate required fields
        const validation = this.validate(data);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        // Check if ID already exists
        if (this.store.exists(this.collection, data.id)) {
            return { 
                success: false, 
                errors: ['Ya existe un trainer con ese ID'] 
            };
        }

        // Create trainer with default values
        const trainer = {
            id: data.id,
            nombres: data.nombres.trim(),
            apellidos: data.apellidos.trim(),
            especialidad: data.especialidad.trim(),
            horario: data.horario || [],
            rutasAsignadas: [],
            createdAt: new Date().toISOString()
        };

        this.store.create(this.collection, trainer);
        
        return { 
            success: true, 
            data: trainer,
            message: 'Trainer registrado exitosamente'
        };
    }

    /**
     * Update an existing trainer
     * @param {string} id - Trainer ID
     * @param {Object} updates - Fields to update
     * @returns {Object} Result with success status
     */
    update(id, updates) {
        const trainer = this.getById(id);
        if (!trainer) {
            return { success: false, errors: ['Trainer no encontrado'] };
        }

        // Validate updates
        const validation = this.validate(updates, true);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        // Apply updates
        const updatedTrainer = this.store.update(this.collection, id, {
            ...updates,
            updatedAt: new Date().toISOString()
        });

        return { 
            success: true, 
            data: updatedTrainer,
            message: 'Trainer actualizado exitosamente'
        };
    }

    /**
     * Delete a trainer
     * @param {string} id - Trainer ID
     * @returns {Object} Result with success status
     */
    delete(id) {
        const trainer = this.getById(id);
        if (!trainer) {
            return { success: false, errors: ['Trainer no encontrado'] };
        }

        // Check if trainer has assigned routes
        if (trainer.rutasAsignadas && trainer.rutasAsignadas.length > 0) {
            return { 
                success: false, 
                errors: ['No se puede eliminar el trainer porque tiene rutas asignadas'] 
            };
        }

        // Check if trainer has active enrollments
        const enrollments = this.store.find('enrollments', e => e.trainerId === id);
        if (enrollments.length > 0) {
            return { 
                success: false, 
                errors: ['No se puede eliminar el trainer porque tiene matrículas asociadas'] 
            };
        }

        this.store.delete(this.collection, id);
        
        return { 
            success: true, 
            message: 'Trainer eliminado exitosamente' 
        };
    }

    /**
     * Assign a route to a trainer
     * @param {string} trainerId - Trainer ID
     * @param {string} routeId - Route ID
     * @returns {Object} Result with success status
     */
    assignRoute(trainerId, routeId) {
        const trainer = this.getById(trainerId);
        if (!trainer) {
            return { success: false, errors: ['Trainer no encontrado'] };
        }

        const route = this.store.getById('routes', routeId);
        if (!route) {
            return { success: false, errors: ['Ruta no encontrada'] };
        }

        if (trainer.rutasAsignadas.includes(routeId)) {
            return { 
                success: false, 
                errors: ['El trainer ya tiene asignada esta ruta'] 
            };
        }

        const updatedRoutes = [...trainer.rutasAsignadas, routeId];
        this.store.update(this.collection, trainerId, { 
            rutasAsignadas: updatedRoutes 
        });

        return { 
            success: true, 
            message: `Ruta "${route.nombre}" asignada al trainer` 
        };
    }

    /**
     * Remove a route from a trainer
     * @param {string} trainerId - Trainer ID
     * @param {string} routeId - Route ID
     * @returns {Object} Result with success status
     */
    removeRoute(trainerId, routeId) {
        const trainer = this.getById(trainerId);
        if (!trainer) {
            return { success: false, errors: ['Trainer no encontrado'] };
        }

        const updatedRoutes = trainer.rutasAsignadas.filter(r => r !== routeId);
        this.store.update(this.collection, trainerId, { 
            rutasAsignadas: updatedRoutes 
        });

        return { 
            success: true, 
            message: 'Ruta removida del trainer' 
        };
    }

    /**
     * Get trainers by specialty
     * @param {string} especialidad - Specialty to filter by
     * @returns {Array} Filtered trainers
     */
    getByEspecialidad(especialidad) {
        return this.store.find(this.collection, t => 
            t.especialidad.toLowerCase() === especialidad.toLowerCase()
        );
    }

    /**
     * Get trainers with assigned routes
     * @returns {Array} Trainers with routes
     */
    getWithRoutes() {
        return this.store.find(this.collection, t => 
            t.rutasAsignadas && t.rutasAsignadas.length > 0
        );
    }

    /**
     * Get trainers available for assignment
     * @returns {Array} Available trainers
     */
    getAvailable() {
        return this.getAll();
    }

    /**
     * Search trainers by name or ID
     * @param {string} query - Search query
     * @returns {Array} Matching trainers
     */
    search(query) {
        const q = query.toLowerCase().trim();
        return this.store.find(this.collection, t => 
            t.id.toLowerCase().includes(q) ||
            t.nombres.toLowerCase().includes(q) ||
            t.apellidos.toLowerCase().includes(q) ||
            t.especialidad.toLowerCase().includes(q)
        );
    }

    /**
     * Get trainer with full route details
     * @param {string} id - Trainer ID
     * @returns {Object|null} Trainer with populated routes
     */
    getWithRouteDetails(id) {
        const trainer = this.getById(id);
        if (!trainer) return null;

        const routes = this.store.getAll('routes');
        const rutasDetalle = trainer.rutasAsignadas.map(routeId => {
            const route = routes.find(r => r.id === routeId);
            return route || { id: routeId, nombre: 'Ruta no encontrada' };
        });

        return {
            ...trainer,
            rutasDetalle
        };
    }

    /**
     * Validate trainer data
     * @param {Object} data - Data to validate
     * @param {boolean} isUpdate - Is this an update operation
     * @returns {Object} Validation result
     */
    validate(data, isUpdate = false) {
        const errors = [];

        if (!isUpdate) {
            if (!data.id || data.id.trim() === '') {
                errors.push('El ID es obligatorio');
            }
        }

        if (data.nombres !== undefined && data.nombres.trim() === '') {
            errors.push('Los nombres son obligatorios');
        }

        if (data.apellidos !== undefined && data.apellidos.trim() === '') {
            errors.push('Los apellidos son obligatorios');
        }

        if (data.especialidad !== undefined && data.especialidad.trim() === '') {
            errors.push('La especialidad es obligatoria');
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Get statistics about trainers
     * @returns {Object} Statistics object
     */
    getStatistics() {
        const trainers = this.getAll();
        const routes = this.store.getAll('routes');
        
        const trainersWithRoutes = trainers.filter(t => 
            t.rutasAsignadas && t.rutasAsignadas.length > 0
        );

        return {
            total: trainers.length,
            conRutas: trainersWithRoutes.length,
            sinRutas: trainers.length - trainersWithRoutes.length,
            especialidades: [...new Set(trainers.map(t => t.especialidad))].length
        };
    }
}

// Export for ES6 modules
export { TrainerService };
export default TrainerService;