// GradeService - Servicio para CRUD y lógica de notas
class GradeService {
    constructor(store) {
        this.store = store;
        this.collection = 'grades';
        this.passingGrade = 60;
    }

    // Obtener todas las notas
    getAll() {
        return this.store.getAll(this.collection);
    }

    // Obtener nota por ID
    getById(id) {
        return this.store.getById(this.collection, id);
    }

    // Crear una nueva nota
    create(data) {
        // Validar campos requeridos
        const validation = this.validate(data);
        if (!validation.valid) {
            return { success: false, errors: validation.errors };
        }

        const { camperId, enrollmentId, moduloNombre, notaTeorica, notaPractica, quizes } = data;

        // Obtener camper
        const camper = this.store.getById('campers', camperId);
        if (!camper) {
            return { success: false, errors: ['Camper no encontrado'] };
        }

        // Verificar si el camper está matriculado
        const enrollment = enrollmentId 
            ? this.store.getById('enrollments', enrollmentId)
            : this.store.findOne('enrollments', e => e.camperId === camperId);

        if (!enrollment) {
            return { success: false, errors: ['El camper no está matriculado'] };
        }

        // Calcular nota final
        const notaFinal = (notaTeorica * 0.30) + (notaPractica * 0.60) + (quizes * 0.10);
        const aprobado = notaFinal >= this.passingGrade;

        // Crear nota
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

        // Actualizar nivel de riesgo del camper
        if (!aprobado) {
            this.store.update('campers', camperId, { riesgo: 'Alto' });
        } else {
            // Si estaba en alto riesgo y ahora aprueba, revisar si todas las notas aprueban
            if (camper.riesgo === 'Alto') {
                // Verificar si todas las notas están aprobadas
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

    // Actualizar una nota
    update(id, updates) {
        const grade = this.getById(id);
        if (!grade) {
            return { success: false, errors: ['Nota no encontrada'] };
        }

        // Recalcular si se actualizan notas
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

    // Eliminar una nota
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

    // Obtener notas por camper
    getByCamper(camperId) {
        return this.store.find(this.collection, g => g.camperId === camperId);
    }

    // Obtener notas por matrícula
    getByEnrollment(enrollmentId) {
        return this.store.find(this.collection, g => g.enrollmentId === enrollmentId);
    }

    // Obtener notas por módulo
    getByModule(moduloNombre) {
        return this.store.find(this.collection, g => 
            g.moduloNombre.toLowerCase() === moduloNombre.toLowerCase()
        );
    }

    // Obtener notas reprobadas
    getFailed() {
        return this.store.find(this.collection, g => !g.aprobado);
    }

    // Obtener notas aprobadas
    getPassed() {
        return this.store.find(this.collection, g => g.aprobado);
    }

    // Obtener campers en alto riesgo por notas perdidas
    getHighRiskCampers() {
        const failedGrades = this.getFailed();
        const campers = this.store.getAll('campers');
        const result = [];

        // Agrupar por camper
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

    // Obtener campers con bajo desempeño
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

    // Obtener estadísticas por módulo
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

        // Calcular promedios
        return Object.values(modules).map(m => ({
            ...m,
            total: m.aprobados + m.reprobados,
            promedio: (m.notas.reduce((a, b) => a + b, 0) / m.notas.length).toFixed(2),
            porcentajeAprobacion: ((m.aprobados / (m.aprobados + m.reprobados)) * 100).toFixed(1)
        }));
    }

    // Obtener nota con detalles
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

    // Buscar notas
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

    // Validar datos de nota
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

    // Obtener estadísticas de notas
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