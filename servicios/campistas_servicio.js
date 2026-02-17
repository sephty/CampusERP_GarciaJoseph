/**
 * CamperService - Service class for Camper CRUD operations
 * Handles all data operations for campers (students)
 */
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

    /**
     * Get all campers
     * @returns {Array} Array of campers
     */
    getAll() {
        return this.store.getAll(this.collection);
    }

    /**
     * Get camper by ID
     * @param {string} id - Camper ID
     * @returns {Object|null} Camper or null
     */
    getById(id) {
        return this.store.getById(this.collection, id);
    }

    /**
     * Create a new camper
     * @param {Object} data - Camper data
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
                errors: ['Ya existe un camper con ese número de identificación'] 
            };
        }

        // Create camper with default values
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

    /**
     * Update an existing camper
     * @param {string} id - Camper ID
     * @param {Object} updates - Fields to update
     * @returns {Object} Result with success status
     */
    update(id, updates) {
        const camper = this.getById(id);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        // Validate updates
        const validation = this.validate(updates, true);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        // Apply updates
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

    /**
     * Delete a camper
     * @param {string} id - Camper ID
     * @returns {Object} Result with success status
     */
    delete(id) {
        const camper = this.getById(id);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        // Check if camper has enrollments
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

    /**
     * Register initial grade for a camper
     * @param {string} camperId - Camper ID
     * @param {number} notaTeorica - Theoretical grade (0-100)
     * @param {number} notaPractica - Practical grade (0-100)
     * @returns {Object} Result with success status
     */
    registerInitialGrade(camperId, notaTeorica, notaPractica) {
        const camper = this.getById(camperId);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        // Check camper state
        if (camper.estado !== 'Inscrito' && camper.estado !== 'En proceso de ingreso') {
            return { 
                success: false, 
                errors: ['El camper debe estar en estado "Inscrito" o "En proceso de ingreso"'] 
            };
        }

        // Validate grades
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

    /**
     * Get campers by state
     * @param {string} estado - State to filter by
     * @returns {Array} Filtered campers
     */
    getByEstado(estado) {
        return this.store.find(this.collection, c => c.estado === estado);
    }

    /**
     * Get campers by risk level
     * @param {string} riesgo - Risk level
     * @returns {Array} Filtered campers
     */
    getByRiesgo(riesgo) {
        return this.store.find(this.collection, c => c.riesgo === riesgo);
    }

    /**
     * Get high risk campers
     * @returns {Array} High risk campers
     */
    getHighRisk() {
        return this.getByRiesgo('Alto');
    }

    /**
     * Get approved campers (ready for enrollment)
     * @returns {Array} Approved campers
     */
    getApproved() {
        return this.getByEstado('Aprobado');
    }

    /**
     * Search campers by name or ID
     * @param {string} query - Search query
     * @returns {Array} Matching campers
     */
    search(query) {
        const q = query.toLowerCase().trim();
        return this.store.find(this.collection, c => 
            c.id.toLowerCase().includes(q) ||
            c.nombres.toLowerCase().includes(q) ||
            c.apellidos.toLowerCase().includes(q)
        );
    }

    /**
     * Update camper state
     * @param {string} id - Camper ID
     * @param {string} nuevoEstado - New state
     * @returns {Object} Result
     */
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

    /**
     * Update camper risk level
     * @param {string} id - Camper ID
     * @param {string} riesgo - Risk level
     * @returns {Object} Result
     */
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

    /**
     * Validate camper data
     * @param {Object} data - Data to validate
     * @param {boolean} isUpdate - Is this an update operation
     * @returns {Object} Validation result
     */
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

    /**
     * Get statistics about campers
     * @returns {Object} Statistics object
     */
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