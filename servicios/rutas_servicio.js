// RouteService - Servicio para CRUD y lógica de rutas de formación
class RouteService {
    constructor(store) {
        this.store = store;
        this.collection = 'routes';
        this.maxCapacity = 33;
        
        this.defaultModules = this.buildModules();
    }

    buildModules(sgdbPrincipal = 'PostgreSQL', sgdbAlternativo = 'MySQL') {
        return [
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
                temas: ['MySQL', 'MongoDB', 'PostgreSQL'],
                sgdbPrincipal,
                sgdbAlternativo
            },
            {
                nombre: 'Backend',
                temas: ['NetCore', 'Spring Boot', 'NodeJS', 'Express']
            }
        ];
    }

    // Obtener todas las rutas
    getAll() {
        return this.store.getAll(this.collection);
    }

    // Obtener ruta por ID
    getById(id) {
        return this.store.getById(this.collection, id);
    }

    // Crear una nueva ruta
    create(data) {
        // Validar campos requeridos
        const validation = this.validate(data);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        // Verificar si el nombre de la ruta ya existe
        const existingRoute = this.store.findOne(this.collection, r => 
            r.nombre.toLowerCase() === data.nombre.toLowerCase().trim()
        );
        
        if (existingRoute) {
            return { 
                success: false, 
                errors: ['Ya existe una ruta con ese nombre'] 
            };
        }

        // Crear ruta
        const route = {
            id: Date.now().toString(),
            nombre: data.nombre.trim(),
            modulos: data.modulos || this.buildModules(data.sgdbPrincipal, data.sgdbAlternativo),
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

    // Actualizar una ruta
    update(id, updates) {
        const route = this.getById(id);
        if (!route) {
            return { success: false, errors: ['Ruta no encontrada'] };
        }

        // Validar datos para actualización
        const validation = this.validate(updates, true);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        // Verificar nombre duplicado si se actualiza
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

        // Aplicar actualización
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

    // Eliminar una ruta
    delete(id) {
        const route = this.getById(id);
        if (!route) {
            return { success: false, errors: ['Ruta no encontrada'] };
        }

        // Verificar si la ruta tiene matrículas activas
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

    // Agregar un módulo a una ruta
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

    // Eliminar un módulo de una ruta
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

    // Contar matrículas de una ruta
    getEnrollmentCount(routeId) {
        const enrollments = this.store.find('enrollments', e => e.routeId === routeId);
        return enrollments.length;
    }

    // Validar si la ruta tiene cupos
    hasCapacity(routeId) {
        const route = this.getById(routeId);
        if (!route) return false;
        
        const enrollmentCount = this.getEnrollmentCount(routeId);
        return enrollmentCount < route.capacidadMaxima;
    }

    // Obtener rutas con cupos disponibles
    getAvailable() {
        return this.getAll().filter(route => this.hasCapacity(route.id));
    }

    // Buscar rutas por nombre
    search(query) {
        const q = query.toLowerCase().trim();
        return this.store.find(this.collection, r => 
            r.nombre.toLowerCase().includes(q)
        );
    }

    // Obtener ruta con detalle de inscripciones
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

    // Validar datos de ruta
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

    // Obtener estadísticas de rutas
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