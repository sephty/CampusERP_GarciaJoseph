/**
 * RouteService - Service class for Training Route CRUD operations
 * Handles all data operations for training routes/paths
 */
class RouteService {
    constructor(store) {
        this.store = store;
        this.collection = 'routes';
        this.maxCapacity = 33;
        
        this.defaultModules = [
            {
                nombre: 'Fundamentos de programación',
                temas: ['Introducción a la algoritmia', 'PSeInt', 'Python']
            },
            {
                nombre: 'Programación Web',
                temas: ['HTML', 'CSS', 'Bootstrap']
            },
            {
                nombre: 'Programación formal',
                temas: ['Java', 'JavaScript', 'C#']
            },
            {
                nombre: 'Bases de datos',
                temas: ['MySQL', 'MongoDB', 'PostgreSQL']
            },
            {
                nombre: 'Backend',
                temas: ['NetCore', 'Spring Boot', 'NodeJS', 'Express']
            }
        ];
    }

    /**
     * Get all routes
     * @returns {Array} Array of routes
     */
    getAll() {
        return this.store.getAll(this.collection);
    }

    /**
     * Get route by ID
     * @param {string} id - Route ID
     * @returns {Object|null} Route or null
     */
    getById(id) {
        return this.store.getById(this.collection, id);
    }

    /**
     * Create a new route
     * @param {Object} data - Route data
     * @returns {Object} Result with success status
     */
    create(data) {
        // Validate required fields
        const validation = this.validate(data);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        // Check if route name already exists
        const existingRoute = this.store.findOne(this.collection, r => 
            r.nombre.toLowerCase() === data.nombre.toLowerCase().trim()
        );
        
        if (existingRoute) {
            return { 
                success: false, 
                errors: ['Ya existe una ruta con ese nombre'] 
            };
        }

        // Create route
        const route = {
            id: Date.now().toString(),
            nombre: data.nombre.trim(),
            modulos: data.modulos || this.defaultModules,
            capacidadMaxima: data.capacidadMaxima || this.maxCapacity,
            createdAt: new Date().toISOString()
        };

        this.store.create(this.collection, route);
        
        return { 
            success: true, 
            data: route,
            message: 'Ruta creada exitosamente'
        };
    }

    /**
     * Update an existing route
     * @param {string} id - Route ID
     * @param {Object} updates - Fields to update
     * @returns {Object} Result with success status
     */
    update(id, updates) {
        const route = this.getById(id);
        if (!route) {
            return { success: false, errors: ['Ruta no encontrada'] };
        }

        // Validate updates
        const validation = this.validate(updates, true);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        // Check for duplicate name if name is being updated
        if (updates.nombre) {
            const existingRoute = this.store.findOne(this.collection, r => 
                r.id !== id && r.nombre.toLowerCase() === updates.nombre.toLowerCase().trim()
            );
            
            if (existingRoute) {
                return { 
                    success: false, 
                    errors: ['Ya existe una ruta con ese nombre'] 
                };
            }
        }

        // Apply updates
        const updatedRoute = this.store.update(this.collection, id, {
            ...updates,
            updatedAt: new Date().toISOString()
        });

        return { 
            success: true, 
            data: updatedRoute,
            message: 'Ruta actualizada exitosamente'
        };
    }

    /**
     * Delete a route
     * @param {string} id - Route ID
     * @returns {Object} Result with success status
     */
    delete(id) {
        const route = this.getById(id);
        if (!route) {
            return { success: false, errors: ['Ruta no encontrada'] };
        }

        // Check if route has active enrollments
        const enrollments = this.store.find('enrollments', e => e.routeId === id);
        if (enrollments.length > 0) {
            return { 
                success: false, 
                errors: ['No se puede eliminar la ruta porque tiene matrículas asociadas'] 
            };
        }

        this.store.delete(this.collection, id);
        
        return { 
            success: true, 
            message: 'Ruta eliminada exitosamente' 
        };
    }

    /**
     * Add a module to a route
     * @param {string} routeId - Route ID
     * @param {Object} modulo - Module to add
     * @returns {Object} Result with success status
     */
    addModule(routeId, modulo) {
        const route = this.getById(routeId);
        if (!route) {
            return { success: false, errors: ['Ruta no encontrada'] };
        }

        if (!modulo.nombre || modulo.nombre.trim() === '') {
            return { success: false, errors: ['El nombre del módulo es obligatorio'] };
        }

        const updatedModules = [...route.modulos, {
            nombre: modulo.nombre.trim(),
            temas: modulo.temas || []
        }];

        this.store.update(this.collection, routeId, { modulos: updatedModules });

        return { 
            success: true, 
            message: 'Módulo agregado exitosamente' 
        };
    }

    /**
     * Remove a module from a route
     * @param {string} routeId - Route ID
     * @param {number} moduleIndex - Module index
     * @returns {Object} Result with success status
     */
    removeModule(routeId, moduleIndex) {
        const route = this.getById(routeId);
        if (!route) {
            return { success: false, errors: ['Ruta no encontrada'] };
        }

        if (moduleIndex < 0 || moduleIndex >= route.modulos.length) {
            return { success: false, errors: ['Índice de módulo no válido'] };
        }

        const updatedModules = route.modulos.filter((_, i) => i !== moduleIndex);
        this.store.update(this.collection, routeId, { modulos: updatedModules });

        return { 
            success: true, 
            message: 'Módulo eliminado exitosamente' 
        };
    }

    /**
     * Get current enrollment count for a route
     * @param {string} routeId - Route ID
     * @returns {number} Number of enrollments
     */
    getEnrollmentCount(routeId) {
        const enrollments = this.store.find('enrollments', e => e.routeId === routeId);
        return enrollments.length;
    }

    /**
     * Check if route has available capacity
     * @param {string} routeId - Route ID
     * @returns {boolean} True if has capacity
     */
    hasCapacity(routeId) {
        const route = this.getById(routeId);
        if (!route) return false;
        
        const enrollmentCount = this.getEnrollmentCount(routeId);
        return enrollmentCount < route.capacidadMaxima;
    }

    /**
     * Get available routes (with capacity)
     * @returns {Array} Routes with available capacity
     */
    getAvailable() {
        return this.getAll().filter(route => this.hasCapacity(route.id));
    }

    /**
     * Search routes by name
     * @param {string} query - Search query
     * @returns {Array} Matching routes
     */
    search(query) {
        const q = query.toLowerCase().trim();
        return this.store.find(this.collection, r => 
            r.nombre.toLowerCase().includes(q)
        );
    }

    /**
     * Get route with enrollment details
     * @param {string} id - Route ID
     * @returns {Object|null} Route with enrollment info
     */
    getWithDetails(id) {
        const route = this.getById(id);
        if (!route) return null;

        const enrollments = this.store.find('enrollments', e => e.routeId === id);
        const trainers = this.store.getAll('trainers');
        
        // Get unique trainers for this route
        const trainerIds = [...new Set(enrollments.map(e => e.trainerId))];
        const routeTrainers = trainerIds.map(tid => {
            const trainer = trainers.find(t => t.id === tid);
            return trainer ? { id: tid, nombre: `${trainer.nombres} ${trainer.apellidos}` } : null;
        }).filter(Boolean);

        return {
            ...route,
            inscripciones: enrollments.length,
            cuposDisponibles: route.capacidadMaxima - enrollments.length,
            trainers: routeTrainers
        };
    }

    /**
     * Validate route data
     * @param {Object} data - Data to validate
     * @param {boolean} isUpdate - Is this an update operation
     * @returns {Object} Validation result
     */
    validate(data, isUpdate = false) {
        const errors = [];

        if (data.nombre !== undefined && data.nombre.trim() === '') {
            errors.push('El nombre de la ruta es obligatorio');
        }

        if (data.capacidadMaxima !== undefined) {
            if (typeof data.capacidadMaxima !== 'number' || data.capacidadMaxima < 1) {
                errors.push('La capacidad máxima debe ser un número mayor a 0');
            }
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Get statistics about routes
     * @returns {Object} Statistics object
     */
    getStatistics() {
        const routes = this.getAll();
        const enrollments = this.store.getAll('enrollments');
        
        const routesWithDetails = routes.map(r => this.getWithDetails(r.id));
        
        return {
            total: routes.length,
            disponibles: routesWithDetails.filter(r => r.cuposDisponibles > 0).length,
            llenas: routesWithDetails.filter(r => r.cuposDisponibles === 0).length,
            totalInscritos: enrollments.length
        };
    }
}

// Export for ES6 modules
export { RouteService };
export default RouteService;