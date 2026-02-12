const fs = require('fs');
const path = require('path');

const DATA_FILES = {
    campers: 'campers.json',
    trainers: 'trainers.json',
    routes: 'routes.json',
    enrollments: 'enrollments.json',
    grades: 'grades.json',
    auth: 'auth.json'
};

const CLAVES_ROL_POR_DEFECTO = {
    coordinador: 'coord123',
    trainer: 'trainer123',
    camper: 'camper123'
};

function normalizeData(data) {
    if (!data.auth || typeof data.auth !== 'object') {
        data.auth = { ...CLAVES_ROL_POR_DEFECTO };
    }

    for (const rol in CLAVES_ROL_POR_DEFECTO) {
        if (!data.auth[rol]) {
            data.auth[rol] = CLAVES_ROL_POR_DEFECTO[rol];
        }
    }
}

function resolveFilePath(fileName) {
    return path.join(process.cwd(), fileName);
}

function loadData(data) {
    try {
        for (const key in DATA_FILES) {
            const fullPath = resolveFilePath(DATA_FILES[key]);
            if (fs.existsSync(fullPath)) {
                const fileContent = fs.readFileSync(fullPath, 'utf8');
                data[key] = JSON.parse(fileContent);
            }
        }

        normalizeData(data);
        console.log('✓ Datos cargados exitosamente');
    } catch (error) {
        console.log('⚠ Error al cargar datos:', error.message);
    }
}

function saveData(data) {
    try {
        for (const key in DATA_FILES) {
            const fullPath = resolveFilePath(DATA_FILES[key]);
            fs.writeFileSync(fullPath, JSON.stringify(data[key], null, 2));
        }
        console.log('✓ Datos guardados exitosamente');
    } catch (error) {
        console.log('⚠ Error al guardar datos:', error.message);
    }
}

module.exports = {
    CLAVES_ROL_POR_DEFECTO,
    loadData,
    saveData
};
