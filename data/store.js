// Store - Capa de persistencia con LocalStorage (CRUD y datos base)
class Store {
    constructor() {
        this.storageKeys = {
            campers: 'erp_campers',
            trainers: 'erp_trainers',
            routes: 'erp_routes',
            enrollments: 'erp_enrollments',
            grades: 'erp_grades',
            auth: 'erp_auth'
        };

        this.defaultPasswords = {
            coordinador: 'coord123',
            trainer: 'trainer123',
            camper: 'camper123'
        };

        // Datos embebidos iniciales (dataset completo)
        this.initialData = {
            campers: [
                { "id": "1001", "nombres": "Juan Carlos", "apellidos": "García López", "direccion": "Calle 45 #12-34", "acudiente": "María López", "telefonos": { "celular": "3001234567", "fijo": "6012345678" }, "estado": "Inscrito", "riesgo": "Bajo", "notaInicial": null },
                { "id": "1002", "nombres": "Laura", "apellidos": "Pérez Medina", "direccion": "Carrera 21 #18-09", "acudiente": "Carlos Pérez", "telefonos": { "celular": "3015551020", "fijo": "6024411200" }, "estado": "Aprobado", "riesgo": "Bajo", "notaInicial": { "teorica": 72, "practica": 80, "promedio": 76 } },
                { "id": "1003", "nombres": "Mateo", "apellidos": "Rojas Díaz", "direccion": "Calle 8 #14-27", "acudiente": "Lina Díaz", "telefonos": { "celular": "3201119087", "fijo": "6043004500" }, "estado": "Cursando", "riesgo": "Bajo", "notaInicial": { "teorica": 85, "practica": 78, "promedio": 81.5 } },
                { "id": "1004", "nombres": "Camila", "apellidos": "Torres Gómez", "direccion": "Carrera 52 #66-30", "acudiente": "José Torres", "telefonos": { "celular": "3117090022", "fijo": "6056501110" }, "estado": "Cursando", "riesgo": "Alto", "notaInicial": { "teorica": 63, "practica": 70, "promedio": 66.5 } },
                { "id": "1005", "nombres": "Sebastián", "apellidos": "Martínez Ruiz", "direccion": "Calle 11 #33-21", "acudiente": "Paola Ruiz", "telefonos": { "celular": "3024509901", "fijo": "6064459911" }, "estado": "Graduado", "riesgo": "Bajo", "notaInicial": { "teorica": 88, "practica": 92, "promedio": 90 } },
                { "id": "1006", "nombres": "Valentina", "apellidos": "Ramírez Castro", "direccion": "Carrera 9 #40-77", "acudiente": "Andrea Castro", "telefonos": { "celular": "3158801100", "fijo": "6071233400" }, "estado": "Retirado", "riesgo": "Bajo", "notaInicial": { "teorica": 61, "practica": 64, "promedio": 62.5 } },
                { "id": "1007", "nombres": "Andrés", "apellidos": "Moreno Vega", "direccion": "Calle 70 #22-15", "acudiente": "Martha Vega", "telefonos": { "celular": "3180007721", "fijo": "6018902233" }, "estado": "Expulsado", "riesgo": "Alto", "notaInicial": { "teorica": 59, "practica": 62, "promedio": 60.5 } }
            ],
            trainers: [
                { "id": "T001", "nombres": "Ana María", "apellidos": "Rodríguez", "especialidad": "NodeJS y Express", "horario": ["Lunes 06:00-10:00", "Miércoles 06:00-10:00", "Viernes 06:00-10:00"], "rutasAsignadas": ["R001"] },
                { "id": "T002", "nombres": "Carlos", "apellidos": "Mendoza", "especialidad": "Java y Spring Boot", "horario": ["Lunes 10:00-14:00", "Martes 10:00-14:00", "Jueves 10:00-14:00"], "rutasAsignadas": ["R002"] },
                { "id": "T003", "nombres": "Diana", "apellidos": "Salazar", "especialidad": ".NET y C#", "horario": ["Martes 14:00-18:00", "Jueves 14:00-18:00", "Sábado 08:00-12:00"], "rutasAsignadas": ["R003"] }
            ],
            routes: [
                { "id": "R001", "nombre": "NodeJS", "modulos": [
                    { "nombre": "Fundamentos de programación", "temas": ["Introducción a la algoritmia", "PSeInt", "Python"] },
                    { "nombre": "Programación Web", "temas": ["HTML", "CSS", "Bootstrap"] },
                    { "nombre": "Programación formal", "temas": ["Java", "JavaScript", "C#"] },
                    { "nombre": "Bases de datos", "temas": ["MySQL", "MongoDB", "PostgreSQL"], "sgdbPrincipal": "MongoDB", "sgdbAlternativo": "PostgreSQL" },
                    { "nombre": "Backend", "temas": ["NetCore", "Spring Boot", "NodeJS", "Express"] }
                ], "capacidadMaxima": 33 },
                { "id": "R002", "nombre": "Java", "modulos": [
                    { "nombre": "Fundamentos de programación", "temas": ["Introducción a la algoritmia", "PSeInt", "Python"] },
                    { "nombre": "Programación Web", "temas": ["HTML", "CSS", "Bootstrap"] },
                    { "nombre": "Programación formal", "temas": ["Java", "JavaScript", "C#"] },
                    { "nombre": "Bases de datos", "temas": ["MySQL", "MongoDB", "PostgreSQL"], "sgdbPrincipal": "MySQL", "sgdbAlternativo": "PostgreSQL" },
                    { "nombre": "Backend", "temas": ["NetCore", "Spring Boot", "NodeJS", "Express"] }
                ], "capacidadMaxima": 33 },
                { "id": "R003", "nombre": "NetCore", "modulos": [
                    { "nombre": "Fundamentos de programación", "temas": ["Introducción a la algoritmia", "PSeInt", "Python"] },
                    { "nombre": "Programación Web", "temas": ["HTML", "CSS", "Bootstrap"] },
                    { "nombre": "Programación formal", "temas": ["Java", "JavaScript", "C#"] },
                    { "nombre": "Bases de datos", "temas": ["MySQL", "MongoDB", "PostgreSQL"], "sgdbPrincipal": "PostgreSQL", "sgdbAlternativo": "MySQL" },
                    { "nombre": "Backend", "temas": ["NetCore", "Spring Boot", "NodeJS", "Express"] }
                ], "capacidadMaxima": 33 }
            ],
            enrollments: [
                { "id": "E001", "camperId": "1003", "camperNombre": "Mateo Rojas Díaz", "routeId": "R001", "routeNombre": "NodeJS", "trainerId": "T001", "trainerNombre": "Ana María Rodríguez", "fechaInicio": "2026-01-15", "fechaFin": "2026-07-15", "salon": "Apollo" },
                { "id": "E002", "camperId": "1004", "camperNombre": "Camila Torres Gómez", "routeId": "R002", "routeNombre": "Java", "trainerId": "T002", "trainerNombre": "Carlos Mendoza", "fechaInicio": "2026-01-20", "fechaFin": "2026-07-20", "salon": "Artemis" },
                { "id": "E003", "camperId": "1005", "camperNombre": "Sebastián Martínez Ruiz", "routeId": "R003", "routeNombre": "NetCore", "trainerId": "T003", "trainerNombre": "Diana Salazar", "fechaInicio": "2025-01-10", "fechaFin": "2025-07-10", "salon": "Sputnik" }
            ],
            grades: [
                { "id": "G001", "camperId": "1003", "enrollmentId": "E001", "moduloNombre": "Fundamentos de programación", "notaTeorica": 78, "notaPractica": 82, "quizes": 75, "notaFinal": 79.5, "aprobado": true, "fecha": "2026-02-10T08:00:00.000Z" },
                { "id": "G002", "camperId": "1003", "enrollmentId": "E001", "moduloNombre": "Programación Web", "notaTeorica": 68, "notaPractica": 74, "quizes": 80, "notaFinal": 72.8, "aprobado": true, "fecha": "2026-03-15T08:00:00.000Z" },
                { "id": "G003", "camperId": "1004", "enrollmentId": "E002", "moduloNombre": "Fundamentos de programación", "notaTeorica": 55, "notaPractica": 58, "quizes": 60, "notaFinal": 57.3, "aprobado": false, "fecha": "2026-02-12T08:00:00.000Z" },
                { "id": "G004", "camperId": "1004", "enrollmentId": "E002", "moduloNombre": "Programación formal", "notaTeorica": 61, "notaPractica": 59, "quizes": 64, "notaFinal": 60.1, "aprobado": true, "fecha": "2026-04-05T08:00:00.000Z" },
                { "id": "G005", "camperId": "1005", "enrollmentId": "E003", "moduloNombre": "Backend", "notaTeorica": 88, "notaPractica": 91, "quizes": 85, "notaFinal": 89.5, "aprobado": true, "fecha": "2025-06-18T08:00:00.000Z" },
                { "id": "G006", "camperId": "1005", "enrollmentId": "E003", "moduloNombre": "Bases de datos", "notaTeorica": 72, "notaPractica": 69, "quizes": 70, "notaFinal": 70, "aprobado": true, "fecha": "2025-05-20T08:00:00.000Z" }
            ]
        };
    }

    init() {
        if (!this.hasData() || !this.hasRequiredData()) {
            this.seedData();
        }
        return this;
    }

    hasData() {
        return localStorage.getItem(this.storageKeys.campers) !== null;
    }

    hasRequiredData() {
        const campers = this.getAll('campers');
        const routes = this.getAll('routes');
        // Chequeos básicos para asegurar que el dataset completo esté presente
        const hasRoutes = routes.some(r => r.id === 'R001') && routes.some(r => r.id === 'R002') && routes.some(r => r.id === 'R003');
        const hasCampers = campers.length >= 7;
        return hasRoutes && hasCampers;
    }

    seedData() {
        this.save('auth', { ...this.defaultPasswords });
        this.save('campers', this.initialData.campers);
        this.save('trainers', this.initialData.trainers);
        this.save('routes', this.initialData.routes);
        this.save('enrollments', this.initialData.enrollments);
        this.save('grades', this.initialData.grades);
    }

    getAll(collection) {
        try {
            const data = localStorage.getItem(this.storageKeys[collection]);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error(`Error reading ${collection}:`, error);
            return [];
        }
    }

    getById(collection, id) {
        const data = this.getAll(collection);
        return data.find(item => item.id === id) || null;
    }

    save(collection, data) {
        try {
            localStorage.setItem(this.storageKeys[collection], JSON.stringify(data));
            return true;
        } catch (error) {
            console.error(`Error saving ${collection}:`, error);
            return false;
        }
    }

    create(collection, record) {
        const data = this.getAll(collection);
        const newRecord = { ...record, id: record.id || Date.now().toString() };
        data.push(newRecord);
        this.save(collection, data);
        return newRecord;
    }

    update(collection, id, updates) {
        const data = this.getAll(collection);
        const index = data.findIndex(item => item.id === id);
        if (index === -1) return null;
        data[index] = { ...data[index], ...updates };
        this.save(collection, data);
        return data[index];
    }

    delete(collection, id) {
        const data = this.getAll(collection);
        const index = data.findIndex(item => item.id === id);
        if (index === -1) return false;
        data.splice(index, 1);
        this.save(collection, data);
        return true;
    }

    find(collection, predicate) {
        return this.getAll(collection).filter(predicate);
    }

    findOne(collection, predicate) {
        return this.getAll(collection).find(predicate) || null;
    }

    exists(collection, id) {
        return this.getById(collection, id) !== null;
    }

    count(collection) {
        return this.getAll(collection).length;
    }

    clearAll() {
        Object.values(this.storageKeys).forEach(key => localStorage.removeItem(key));
    }

    reset() {
        this.clearAll();
        this.seedData();
    }

    exportData() {
        const exportObj = {};
        Object.keys(this.storageKeys).forEach(key => exportObj[key] = this.getAll(key));
        return exportObj;
    }

    importData(data) {
        Object.keys(data).forEach(key => {
            if (this.storageKeys[key]) this.save(key, data[key]);
        });
    }
}

const store = new Store();
export { Store, store };
export default store;