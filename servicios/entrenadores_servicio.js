// TrainerService - Servicio para CRUD y lógica de trainers
class TrainerService {
    constructor(store) {
        this.store = store;
        this.collection = 'trainers';
    }

    // Obtener todos los trainers
    getAll() {
        return this.store.getAll(this.collection);
    }

    // Obtener trainer por ID
    getById(id) {
        return this.store.getById(this.collection, id);
    }

    // Crear un nuevo trainer
    create(data) {
        // Validar campos requeridos
        const validation = this.validate(data);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        // Verificar si el ID ya existe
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

    // Actualizar un trainer
    update(id, updates) {
        const trainer = this.getById(id);
        if (!trainer) {
            return { success: false, errors: ['Trainer no encontrado'] };
        }

        // Validar datos para actualización
        const validation = this.validate(updates, true);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        // Aplicar actualización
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

    // Eliminar un trainer
    delete(id) {
        const trainer = this.getById(id);
        if (!trainer) {
            return { success: false, errors: ['Trainer no encontrado'] };
        }

        // Verificar si el trainer tiene rutas asignadas
        if (trainer.rutasAsignadas && trainer.rutasAsignadas.length > 0) {
            return { 
                success: false, 
                errors: ['No se puede eliminar el trainer porque tiene rutas asignadas'] 
            };
        }

        // Verificar si el trainer tiene matrículas activas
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

    // Asignar una ruta a un trainer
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

    // Remover una ruta de un trainer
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

    // Obtener trainers por especialidad
    getByEspecialidad(especialidad) {
        return this.store.find(this.collection, t => 
            t.especialidad.toLowerCase() === especialidad.toLowerCase()
        );
    }

    // Obtener trainers con rutas asignadas
    getWithRoutes() {
        return this.store.find(this.collection, t => 
            t.rutasAsignadas && t.rutasAsignadas.length > 0
        );
    }

    // Obtener trainers disponibles
    getAvailable() {
        return this.getAll();
    }

    // Buscar trainers por nombre o ID
    search(query) {
        const q = query.toLowerCase().trim();
        return this.store.find(this.collection, t => 
            t.id.toLowerCase().includes(q) ||
            t.nombres.toLowerCase().includes(q) ||
            t.apellidos.toLowerCase().includes(q) ||
            t.especialidad.toLowerCase().includes(q)
        );
    }

    // Obtener trainer con detalles de rutas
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

    // Validar datos de trainer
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

    // Obtener estadísticas de trainers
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