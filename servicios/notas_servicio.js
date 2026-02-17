/**
 * GradeService - Service class for Grade CRUD operations
 * Handles all data operations for student grades
 */
class GradeService {
    constructor(store) {
        this.store = store;
        this.collection = 'grades';
        this.passingGrade = 60;
    }

    /**
     * Get all grades
     * @returns {Array} Array of grades
     */
    getAll() {
        return this.store.getAll(this.collection);
    }

    /**
     * Get grade by ID
     * @param {string} id - Grade ID
     * @returns {Object|null} Grade or null
     */
    getById(id) {
        return this.store.getById(this.collection, id);
    }

    /**
     * Create a new grade
     * @param {Object} data - Grade data
     * @returns {Object} Result with success status
     */
    create(data) {
        // Validate required fields
        const validation = this.validate(data);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        const { camperId, enrollmentId, moduloNombre, notaTeorica, notaPractica, quizes } = data;

        // Get camper
        const camper = this.store.getById('campers', camperId);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        // Check if camper is enrolled
        const enrollment = enrollmentId 
            ? this.store.getById('enrollments', enrollmentId)
            : this.store.findOne('enrollments', e => e.camperId === camperId);

        if (!enrollment) {
            return { success: false, errors: ['El camper no está matriculado'] };
        }

        // Calculate final grade
        const notaFinal = (notaTeorica * 0.30) + (notaPractica * 0.60) + (quizes * 0.10);
        const aprobado = notaFinal >= this.passingGrade;

        // Create grade
        const grade = {
            id: Date.now().toString(),
            camperId: camper.id,
            enrollmentId: enrollment.id,
            moduloNombre: moduloNombre.trim(),
            notaTeorica: parseFloat(notaTeorica),
            notaPractica: parseFloat(notaPractica),
            quizes: parseFloat(quizes),
            notaFinal: parseFloat(notaFinal.toFixed(2)),
            aprobado: aprobado,
            fecha: new Date().toISOString(),
            createdAt: new Date().toISOString()
        };

        this.store.create(this.collection, grade);

        // Update camper risk level
        if (!aprobado) {
            this.store.update('campers', camperId, { riesgo: 'Alto' });
        } else {
            // If camper was high risk and now passed, update to low
            if (camper.riesgo === 'Alto') {
                // Check if all grades are now passing
                const camperGrades = this.getByCamper(camperId);
                const allPassing = camperGrades.every(g => g.aprobado);
                if (allPassing) {
                    this.store.update('campers', camperId, { riesgo: 'Bajo' });
                }
            }
        }

        return { 
            success: true, 
            data: grade,
            message: `Nota registrada. Nota final: ${notaFinal.toFixed(2)} - ${aprobado ? 'APROBADO' : 'REPROBADO'}`
        };
    }

    /**
     * Update an existing grade
     * @param {string} id - Grade ID
     * @param {Object} updates - Fields to update
     * @returns {Object} Result with success status
     */
    update(id, updates) {
        const grade = this.getById(id);
        if (!grade) {
            return { success: false, errors: ['Nota no encontrada'] };
        }

        // Recalculate if grades are updated
        let notaFinal = grade.notaFinal;
        let aprobado = grade.aprobado;

        if (updates.notaTeorica !== undefined || updates.notaPractica !== undefined || updates.quizes !== undefined) {
            const nt = updates.notaTeorica ?? grade.notaTeorica;
            const np = updates.notaPractica ?? grade.notaPractica;
            const qz = updates.quizes ?? grade.quizes;

            notaFinal = (nt * 0.30) + (np * 0.60) + (qz * 0.10);
            aprobado = notaFinal >= this.passingGrade;
        }

        const updatedGrade = this.store.update(this.collection, id, {
            ...updates,
            notaFinal: parseFloat(notaFinal.toFixed(2)),
            aprobado: aprobado,
            updatedAt: new Date().toISOString()
        });

        return { 
            success: true, 
            data: updatedGrade,
            message: 'Nota actualizada exitosamente'
        };
    }

    /**
     * Delete a grade
     * @param {string} id - Grade ID
     * @returns {Object} Result with success status
     */
    delete(id) {
        const grade = this.getById(id);
        if (!grade) {
            return { success: false, errors: ['Nota no encontrada'] };
        }

        this.store.delete(this.collection, id);
        
        return { 
            success: true, 
            message: 'Nota eliminada exitosamente' 
        };
    }

    /**
     * Get grades by camper ID
     * @param {string} camperId - Camper ID
     * @returns {Array} Grades for the camper
     */
    getByCamper(camperId) {
        return this.store.find(this.collection, g => g.camperId === camperId);
    }

    /**
     * Get grades by enrollment ID
     * @param {string} enrollmentId - Enrollment ID
     * @returns {Array} Grades for the enrollment
     */
    getByEnrollment(enrollmentId) {
        return this.store.find(this.collection, g => g.enrollmentId === enrollmentId);
    }

    /**
     * Get grades by module name
     * @param {string} moduloNombre - Module name
     * @returns {Array} Grades for the module
     */
    getByModule(moduloNombre) {
        return this.store.find(this.collection, g => 
            g.moduloNombre.toLowerCase() === moduloNombre.toLowerCase()
        );
    }

    /**
     * Get failed grades (below passing grade)
     * @returns {Array} Failed grades
     */
    getFailed() {
        return this.store.find(this.collection, g => !g.aprobado);
    }

    /**
     * Get passed grades
     * @returns {Array} Passed grades
     */
    getPassed() {
        return this.store.find(this.collection, g => g.aprobado);
    }

    /**
     * Get high risk campers (campers with failed grades)
     * @returns {Array} High risk campers with their failed grades
     */
    getHighRiskCampers() {
        const failedGrades = this.getFailed();
        const campers = this.store.getAll('campers');
        const result = [];

        // Group by camper
        const byCamper = {};
        failedGrades.forEach(grade => {
            if (!byCamper[grade.camperId]) {
                const camper = campers.find(c => c.id === grade.camperId);
                byCamper[grade.camperId] = {
                    id: grade.camperId,
                    nombre: camper ? `${camper.nombres} ${camper.apellidos}` : 'Desconocido',
                    estado: camper?.estado || 'Desconocido',
                    modulosPerdidos: []
                };
            }
            byCamper[grade.camperId].modulosPerdidos.push({
                modulo: grade.moduloNombre,
                nota: grade.notaFinal
            });
        });

        return Object.values(byCamper);
    }

    /**
     * Get low performance campers (grade average below passing)
     * @returns {Array} Low performance campers
     */
    getLowPerformanceCampers() {
        const campers = this.store.getAll('campers');
        const result = [];

        campers.forEach(camper => {
            const grades = this.getByCamper(camper.id);
            if (grades.length > 0) {
                const avg = grades.reduce((sum, g) => sum + g.notaFinal, 0) / grades.length;
                if (avg < this.passingGrade) {
                    result.push({
                        id: camper.id,
                        nombre: `${camper.nombres} ${camper.apellidos}`,
                        promedio: avg.toFixed(2),
                        modulos: grades.length
                    });
                }
            }
        });

        return result;
    }

    /**
     * Get module statistics
     * @returns {Object} Statistics by module
     */
    getModuleStatistics() {
        const grades = this.getAll();
        const enrollments = this.store.getAll('enrollments');
        const modules = {};

        grades.forEach(grade => {
            const enrollment = enrollments.find(e => e.id === grade.enrollmentId);
            const routeName = enrollment ? enrollment.routeNombre : 'Sin ruta';
            const trainerName = enrollment ? enrollment.trainerNombre : 'Sin trainer';
            const key = `${grade.moduloNombre}|${routeName}`;

            if (!modules[key]) {
                modules[key] = {
                    modulo: grade.moduloNombre,
                    ruta: routeName,
                    trainer: trainerName,
                    aprobados: 0,
                    reprobados: 0,
                    notas: []
                };
            }

            if (grade.aprobado) {
                modules[key].aprobados++;
            } else {
                modules[key].reprobados++;
            }
            modules[key].notas.push(grade.notaFinal);
        });

        // Calculate averages
        return Object.values(modules).map(m => ({
            ...m,
            total: m.aprobados + m.reprobados,
            promedio: (m.notas.reduce((a, b) => a + b, 0) / m.notas.length).toFixed(2),
            porcentajeAprobacion: ((m.aprobados / (m.aprobados + m.reprobados)) * 100).toFixed(1)
        }));
    }

    /**
     * Get grade with full details
     * @param {string} id - Grade ID
     * @returns {Object|null} Grade with details
     */
    getWithDetails(id) {
        const grade = this.getById(id);
        if (!grade) return null;

        const camper = this.store.getById('campers', grade.camperId);
        const enrollment = this.store.getById('enrollments', grade.enrollmentId);

        return {
            ...grade,
            camperDetalle: camper,
            enrollmentDetalle: enrollment
        };
    }

    /**
     * Search grades
     * @param {string} query - Search query
     * @returns {Array} Matching grades
     */
    search(query) {
        const q = query.toLowerCase().trim();
        const campers = this.store.getAll('campers');
        
        return this.store.find(this.collection, g => {
            const camper = campers.find(c => c.id === g.camperId);
            const camperName = camper ? `${camper.nombres} ${camper.apellidos}` : '';
            return camperName.toLowerCase().includes(q) || 
                   g.moduloNombre.toLowerCase().includes(q);
        });
    }

    /**
     * Validate grade data
     * @param {Object} data - Data to validate
     * @returns {Object} Validation result
     */
    validate(data) {
        const errors = [];

        if (!data.camperId || data.camperId.trim() === '') {
            errors.push('El camper es obligatorio');
        }

        if (!data.moduloNombre || data.moduloNombre.trim() === '') {
            errors.push('El nombre del módulo es obligatorio');
        }

        if (data.notaTeorica === undefined || data.notaTeorica === '') {
            errors.push('La nota teórica es obligatoria');
        } else if (data.notaTeorica < 0 || data.notaTeorica > 100) {
            errors.push('La nota teórica debe estar entre 0 y 100');
        }

        if (data.notaPractica === undefined || data.notaPractica === '') {
            errors.push('La nota práctica es obligatoria');
        } else if (data.notaPractica < 0 || data.notaPractica > 100) {
            errors.push('La nota práctica debe estar entre 0 y 100');
        }

        if (data.quizes === undefined || data.quizes === '') {
            errors.push('La nota de quizes/trabajos es obligatoria');
        } else if (data.quizes < 0 || data.quizes > 100) {
            errors.push('La nota de quizes/trabajos debe estar entre 0 y 100');
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Get statistics about grades
     * @returns {Object} Statistics object
     */
    getStatistics() {
        const grades = this.getAll();
        
        if (grades.length === 0) {
            return {
                total: 0,
                aprobados: 0,
                reprobados: 0,
                promedioGeneral: 0,
                porcentajeAprobacion: 0
            };
        }

        const aprobados = grades.filter(g => g.aprobado).length;
        const reprobados = grades.length - aprobados;
        const promedioGeneral = grades.reduce((sum, g) => sum + g.notaFinal, 0) / grades.length;

        return {
            total: grades.length,
            aprobados: aprobados,
            reprobados: reprobados,
            promedioGeneral: promedioGeneral.toFixed(2),
            porcentajeAprobacion: ((aprobados / grades.length) * 100).toFixed(1)
        };
    }
}

// Export for ES6 modules
export { GradeService };
export default GradeService;