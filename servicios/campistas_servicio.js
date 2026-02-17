// CamperService - Servicio para CRUD y reglas de negocio de campers
class CamperService {
    constructor(store) {
        this.store = store;
        this.collection = 'campers';
        
        this.validStates = [
            'En proceso de ingreso',
            'Inscrito',
            'Aprobado',
            'Cursando',
            'Graduado',
            'Expulsado',
            'Retirado'
        ];
        
        this.riskLevels = ['Bajo', 'Alto'];
    }

    // Obtener todos los campers
    getAll() {
        return this.store.getAll(this.collection);
    }

    // Obtener un camper por ID
    getById(id) {
        return this.store.getById(this.collection, id);
    }

    // Crear un nuevo camper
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
                errors: ['Ya existe un camper con ese número de identificación'] 
            };
        }

        // Crear camper con valores por defecto
        const camper = {
            id: data.id,
            nombres: data.nombres.trim(),
            apellidos: data.apellidos.trim(),
            direccion: data.direccion.trim(),
            acudiente: data.acudiente.trim(),
            telefonos: {
                celular: data.celular.trim(),
                fijo: data.fijo?.trim() || ''
            },
            estado: 'Inscrito',
            riesgo: 'Bajo',
            notaInicial: null,
            createdAt: new Date().toISOString()
        };

        this.store.create(this.collection, camper);
        
        return { 
            success: true, 
            data: camper,
            message: 'Camper registrado exitosamente'
        };
    }

    // Actualizar un camper
    update(id, updates) {
        const camper = this.getById(id);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        // Validar datos para actualización
        const validation = this.validate(updates, true);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        // Aplicar actualización
        const updatedCamper = this.store.update(this.collection, id, {
            ...updates,
            updatedAt: new Date().toISOString()
        });

        return { 
            success: true, 
            data: updatedCamper,
            message: 'Camper actualizado exitosamente'
        };
    }

    // Eliminar un camper
    delete(id) {
        const camper = this.getById(id);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        // Verificar si el camper tiene matrículas
        const enrollments = this.store.find('enrollments', e => e.camperId === id);
        if (enrollments.length > 0) {
            return { 
                success: false, 
                errors: ['No se puede eliminar el camper porque tiene matrículas asociadas'] 
            };
        }

        this.store.delete(this.collection, id);
        
        return { 
            success: true, 
            message: 'Camper eliminado exitosamente' 
        };
    }

    // Registrar nota inicial de un camper
    registerInitialGrade(camperId, notaTeorica, notaPractica) {
        const camper = this.getById(camperId);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        // Verificar estado del camper
        if (camper.estado !== 'Inscrito' && camper.estado !== 'En proceso de ingreso') {
            return { 
                success: false, 
                errors: ['El camper debe estar en estado "Inscrito" o "En proceso de ingreso"'] 
            };
        }

        // Validar notas
        if (notaTeorica < 0 || notaTeorica > 100 || notaPractica < 0 || notaPractica > 100) {
            return { success: false, errors: ['Las notas deben estar entre 0 y 100'] };
        }

        const promedio = (notaTeorica + notaPractica) / 2;
        
        const updates = {
            notaInicial: {
                teorica: notaTeorica,
                practica: notaPractica,
                promedio: promedio
            },
            estado: promedio >= 60 ? 'Aprobado' : 'Inscrito'
        };

        this.store.update(this.collection, camperId, updates);

        return {
            success: true,
            data: { promedio, aprobado: promedio >= 60 },
            message: promedio >= 60 
                ? `Camper aprobado con nota: ${promedio.toFixed(2)}` 
                : `Camper no aprobó. Nota: ${promedio.toFixed(2)}`
        };
    }

    // Obtener campers por estado
    getByEstado(estado) {
        return this.store.find(this.collection, c => c.estado === estado);
    }

    // Obtener campers por nivel de riesgo
    getByRiesgo(riesgo) {
        return this.store.find(this.collection, c => c.riesgo === riesgo);
    }

    // Obtener campers de alto riesgo
    getHighRisk() {
        return this.getByRiesgo('Alto');
    }

    // Obtener campers aprobados
    getApproved() {
        return this.getByEstado('Aprobado');
    }

    // Buscar campers por nombre o ID
    search(query) {
        const q = query.toLowerCase().trim();
        return this.store.find(this.collection, c => 
            c.id.toLowerCase().includes(q) ||
            c.nombres.toLowerCase().includes(q) ||
            c.apellidos.toLowerCase().includes(q)
        );
    }

    // Actualizar estado de un camper
    updateEstado(id, nuevoEstado) {
        if (!this.validStates.includes(nuevoEstado)) {
            return { success: false, errors: ['Estado no válido'] };
        }

        const camper = this.getById(id);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        this.store.update(this.collection, id, { estado: nuevoEstado });
        
        return { 
            success: true, 
            message: `Estado actualizado a "${nuevoEstado}"` 
        };
    }

    // Actualizar nivel de riesgo de un camper
    updateRiesgo(id, riesgo) {
        if (!this.riskLevels.includes(riesgo)) {
            return { success: false, errors: ['Nivel de riesgo no válido'] };
        }

        const camper = this.getById(id);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        this.store.update(this.collection, id, { riesgo });
        
        return { success: true, message: `Riesgo actualizado a "${riesgo}"` };
    }

    // Validar datos de camper
    validate(data, isUpdate = false) {
        const errors = [];

        if (!isUpdate) {
            if (!data.id || data.id.trim() === '') {
                errors.push('El número de identificación es obligatorio');
            }
        }

        if (data.nombres !== undefined && data.nombres.trim() === '') {
            errors.push('Los nombres son obligatorios');
        }

        if (data.apellidos !== undefined && data.apellidos.trim() === '') {
            errors.push('Los apellidos son obligatorios');
        }

        if (data.direccion !== undefined && data.direccion.trim() === '') {
            errors.push('La dirección es obligatoria');
        }

        if (data.acudiente !== undefined && data.acudiente.trim() === '') {
            errors.push('El acudiente es obligatorio');
        }

        if (data.celular !== undefined && data.celular.trim() === '') {
            errors.push('El teléfono celular es obligatorio');
        }

        if (data.estado !== undefined && !this.validStates.includes(data.estado)) {
            errors.push('Estado no válido');
        }

        if (data.riesgo !== undefined && !this.riskLevels.includes(data.riesgo)) {
            errors.push('Nivel de riesgo no válido');
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    // Obtener estadísticas de campers
    getStatistics() {
        const campers = this.getAll();
        
        return {
            total: campers.length,
            porEstado: this.validStates.reduce((acc, estado) => {
                acc[estado] = campers.filter(c => c.estado === estado).length;
                return acc;
            }, {}),
            altoRiesgo: campers.filter(c => c.riesgo === 'Alto').length,
            bajoRiesgo: campers.filter(c => c.riesgo === 'Bajo').length
        };
    }
}

// Export for ES6 modules
export { CamperService };
export default CamperService;