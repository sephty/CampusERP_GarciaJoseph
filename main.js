
// Persistencia de datos
const readline = require('readline');
const { CLAVES_ROL_POR_DEFECTO, loadData: loadDataFromStore, saveData: saveDataToStore } = require('./data/store');
const { autenticarRol: autenticarRolModulo } = require('./auth/auth');
const servicioCampistas = require('./servicios/campistas_servicio');
const servicioEntrenadores = require('./servicios/entrenadores_servicio');
const servicioRutas = require('./servicios/rutas_servicio');
const servicioMatriculas = require('./servicios/matriculas_servicio');
const servicioNotas = require('./servicios/notas_servicio');

// Crear interfaz readline para entrada del usuario
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const ESTADOS_CAMPER = [
    'En proceso de ingreso',
    'Inscrito',
    'Aprobado',
    'Cursando',
    'Graduado',
    'Expulsado',
    'Retirado'
];

const NIVELES_RIESGO = ['Bajo', 'Alto'];

// Estructura de datos
let data = {
    campers: [],
    trainers: [],
    routes: [],
    enrollments: [],
    grades: [],
    auth: { ...CLAVES_ROL_POR_DEFECTO }
};

// Cargar datos desde archivos JSON
function loadData() {
    loadDataFromStore(data);
}

// Guardar datos en archivos JSON
function saveData() {
    saveDataToStore(data);
}

// Función para hacer preguntas
function question(prompt) {
    return new Promise((resolve) => {
        rl.question(prompt, (answer) => {
            resolve(answer);
        });
    });
}

function clearScreen() {
    console.clear();
}

async function pauseContinue() {
    await question('\nPresione Enter para continuar...');
}

function isEmpty(value) {
    return !value || value.trim() === '';
}

async function askRequiredText(prompt) {
    while (true) {
        const value = (await question(prompt)).trim();
        if (!isEmpty(value)) return value;
        console.log('⚠ Este campo es obligatorio');
    }
}

async function askNumberInRange(prompt, min = 0, max = 100) {
    while (true) {
        const raw = await question(prompt);
        const value = parseFloat(raw);
        if (!Number.isNaN(value) && value >= min && value <= max) return value;
        console.log(`⚠ Ingrese un número válido entre ${min} y ${max}`);
    }
}

async function askOption(prompt, options, defaultIndex = null) {
    while (true) {
        console.log(`\n${prompt}:`);
        options.forEach((option, index) => {
            console.log(`(${index + 1}) ${option}`);
        });

        const defaultText = defaultIndex !== null ? ` [Enter=${defaultIndex + 1}]` : '';
        const input = (await question(`Seleccione opción (1-${options.length})${defaultText}: `)).trim();

        if (input === '' && defaultIndex !== null) {
            return options[defaultIndex];
        }

        const selectedIndex = parseInt(input, 10) - 1;
        if (!Number.isNaN(selectedIndex) && selectedIndex >= 0 && selectedIndex < options.length) {
            return options[selectedIndex];
        }

        console.log('⚠ Opción no válida');
    }
}

async function autenticarRol(rolClave, rolNombre) {
    return autenticarRolModulo(rolClave, rolNombre, data, CLAVES_ROL_POR_DEFECTO, question, pauseContinue);
}

function getServiceContext() {
    return {
        data,
        question,
        askRequiredText,
        askNumberInRange,
        saveData
    };
}

// ==================== REPORTES ====================

async function generateReports() {
    console.log('\n=== MÓDULO DE REPORTES ===');
    console.log('1. Campers inscritos');
    console.log('2. Campers que aprobaron examen inicial');
    console.log('3. Trainers trabajando');
    console.log('4. Campers con bajo rendimiento');
    console.log('5. Campers y trainers por ruta');
    console.log('6. Estadísticas por módulo');
    console.log('0. Volver');
    
    const option = await question('\nSeleccione opción: ');
    
    switch(option) {
        case '1':
            await servicioCampistas.listCampersByStatus(getServiceContext(), 'Inscrito');
            await pauseContinue();
            break;
        case '2':
            await servicioCampistas.listCampersByStatus(getServiceContext(), 'Aprobado');
            await pauseContinue();
            break;
        case '3':
            await servicioEntrenadores.listTrainers(getServiceContext());
            await pauseContinue();
            break;
        case '4':
            await servicioNotas.listLowPerformanceCampers(getServiceContext());
            await pauseContinue();
            break;
        case '5':
            await servicioMatriculas.listEnrollmentsByRoute(getServiceContext());
            await pauseContinue();
            break;
        case '6':
            await servicioNotas.moduleStatistics(getServiceContext());
            await pauseContinue();
            break;
        case '0':
            return;
        default:
            console.log('⚠ Opción no válida');
            await pauseContinue();
            break;
    }
}

// ==================== MENÚS ====================

async function coordinatorMenu() {
    while (true) {
        clearScreen();
        console.log('\n========================================');
        console.log('     MENÚ COORDINADOR ACADÉMICO');
        console.log('========================================');
        console.log('1. Registrar camper');
        console.log('2. Registrar nota examen inicial');
        console.log('3. Crear ruta de entrenamiento');
        console.log('4. Ver rutas');
        console.log('5. Matricular camper');
        console.log('6. Ver campers en riesgo alto');
        console.log('7. Módulo de reportes');
        console.log('0. Salir');
        
        const option = await question('\nSeleccione opción: ');
        
        switch(option) {
            case '1':
                await servicioCampistas.registerCamper(getServiceContext());
                await pauseContinue();
                break;
            case '2':
                await servicioCampistas.registerInitialGrade(getServiceContext());
                await pauseContinue();
                break;
            case '3':
                await servicioRutas.createRoute(getServiceContext());
                await pauseContinue();
                break;
            case '4':
                await servicioRutas.listRoutes(getServiceContext());
                await pauseContinue();
                break;
            case '5':
                await servicioMatriculas.enrollCamper(getServiceContext());
                await pauseContinue();
                break;
            case '6':
                await servicioNotas.listHighRiskCampers(getServiceContext());
                await pauseContinue();
                break;
            case '7':
                await generateReports();
                break;
            case '0':
                return;
            default:
                console.log('⚠ Opción no válida');
                await pauseContinue();
        }
    }
}

async function trainerMenu() {
    while (true) {
        clearScreen();
        console.log('\n========================================');
        console.log('          MENÚ TRAINER');
        console.log('========================================');
        console.log('1. Registrar trainer');
        console.log('2. Ver trainers');
        console.log('3. Registrar notas de módulo');
        console.log('4. Ver mis rutas asignadas');
        console.log('0. Salir');
        
        const option = await question('\nSeleccione opción: ');
        
        switch(option) {
            case '1':
                await servicioEntrenadores.registerTrainer(getServiceContext());
                await pauseContinue();
                break;
            case '2':
                await servicioEntrenadores.listTrainers(getServiceContext());
                await pauseContinue();
                break;
            case '3':
                await servicioNotas.registerModuleGrade(getServiceContext());
                await pauseContinue();
                break;
            case '4':
                await servicioRutas.listRoutes(getServiceContext());
                await pauseContinue();
                break;
            case '0':
                return;
            default:
                console.log('⚠ Opción no válida');
                await pauseContinue();
        }
    }
}

async function camperMenu() {
    while (true) {
        clearScreen();
        console.log('\n========================================');
        console.log('          MENÚ CAMPER');
        console.log('========================================');
        console.log('1. Ver mi información');
        console.log('2. Ver rutas disponibles');
        console.log('0. Salir');
        
        const option = await question('\nSeleccione opción: ');
        
        switch(option) {
            case '1':
                const id = await question('Ingrese su ID: ');
                const camper = data.campers.find(c => c.id === id);
                if (camper) {
                    console.log('\n=== MI INFORMACIÓN ===');
                    console.log(`Nombre: ${camper.nombres} ${camper.apellidos}`);
                    console.log(`Estado: ${camper.estado}`);
                    console.log(`Riesgo: ${camper.riesgo}`);
                } else {
                    console.log('⚠ Camper no encontrado');
                }
                await pauseContinue();
                break;
            case '2':
                await servicioRutas.listRoutes(getServiceContext());
                await pauseContinue();
                break;
            case '0':
                return;
            default:
                console.log('⚠ Opción no válida');
                await pauseContinue();
        }
    }
}

async function mainMenu() {
    loadData();
    
    while (true) {
        clearScreen();
        console.log('\n========================================');
        console.log('     CAMPUSLANDS ERP - SISTEMA');
        console.log('========================================');
        console.log('1. Coordinador Académico');
        console.log('2. Trainer');
        console.log('3. Camper');
        console.log('0. Salir del sistema');
        
        const option = await question('\nSeleccione su rol: ');
        
        switch(option) {
            case '1':
                if (await autenticarRol('coordinador', 'Coordinador')) {
                    await coordinatorMenu();
                }
                break;
            case '2':
                if (await autenticarRol('trainer', 'Trainer')) {
                    await trainerMenu();
                }
                break;
            case '3':
                if (await autenticarRol('camper', 'Camper')) {
                    await camperMenu();
                }
                break;
            case '0':
                console.log('\n¡Hasta pronto!');
                saveData();
                rl.close();
                process.exit(0);
            default:
                console.log('⚠ Opción no válida');
        }
    }
}


console.log('Iniciando CampusLands ERP...');
mainMenu();