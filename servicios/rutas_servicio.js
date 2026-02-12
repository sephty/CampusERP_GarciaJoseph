async function createRoute({ data, askRequiredText, saveData }) {
    console.log('\n=== CREAR NUEVA RUTA DE ENTRENAMIENTO ===');

    const nombre = await askRequiredText('Nombre de la ruta (ej: NodeJS, Java, NetCore): ');
    const exists = data.routes.some(r => r.nombre.toLowerCase() === nombre.toLowerCase());
    if (exists) {
        console.log('⚠ Ya existe una ruta con ese nombre');
        return;
    }

    data.routes.push({
        id: Date.now().toString(),
        nombre,
        modulos: [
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
        ],
        capacidadMaxima: 33
    });

    saveData();
    console.log('✓ Ruta creada exitosamente');
}

async function listRoutes({ data }) {
    console.log('\n=== RUTAS DE ENTRENAMIENTO ===');

    if (data.routes.length === 0) {
        console.log('No hay rutas registradas');
        return;
    }

    data.routes.forEach((route, index) => {
        console.log(`\n${index + 1}. ${route.nombre}`);
        console.log(`   ID: ${route.id}`);
        console.log(`   Módulos: ${route.modulos.length}`);
        console.log(`   Capacidad máxima: ${route.capacidadMaxima}`);
    });
}

module.exports = {
    createRoute,
    listRoutes
};
