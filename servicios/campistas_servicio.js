async function registerCamper({ data, askRequiredText, saveData }) {
    console.log('\n=== REGISTRAR NUEVO CAMPER ===');

    const id = await askRequiredText('Número de identificación: ');
    const exists = data.campers.some(c => c.id === id);
    if (exists) {
        console.log('⚠ Ya existe un camper con ese ID');
        return;
    }

    const nombres = await askRequiredText('Nombres: ');
    const apellidos = await askRequiredText('Apellidos: ');
    const direccion = await askRequiredText('Dirección: ');
    const acudiente = await askRequiredText('Acudiente: ');
    const celular = await askRequiredText('Teléfono celular: ');
    const fijo = await askRequiredText('Teléfono fijo: ');

    data.campers.push({
        id,
        nombres,
        apellidos,
        direccion,
        acudiente,
        telefonos: { celular, fijo },
        estado: 'Inscrito',
        riesgo: 'Bajo',
        notaInicial: null
    });

    saveData();
    console.log('✓ Camper registrado exitosamente');
}

async function listCampersByStatus({ data }, status) {
    console.log(`\n=== CAMPERS EN ESTADO: ${status} ===`);
    const filtered = data.campers.filter(c => c.estado === status);

    if (filtered.length === 0) {
        console.log('No hay campers en este estado');
        return;
    }

    filtered.forEach((camper, index) => {
        console.log(`\n${index + 1}. ${camper.nombres} ${camper.apellidos}`);
        console.log(`   ID: ${camper.id}`);
        console.log(`   Estado: ${camper.estado}`);
        console.log(`   Riesgo: ${camper.riesgo}`);
    });
}

async function registerInitialGrade({ data, question, askNumberInRange, saveData }) {
    console.log('\n=== REGISTRAR NOTA DE EXAMEN INICIAL ===');

    const id = await question('ID del camper: ');
    const camper = data.campers.find(c => c.id === id);

    if (!camper) {
        console.log('⚠ Camper no encontrado');
        return;
    }

    if (camper.estado === 'En proceso de ingreso') {
        camper.estado = 'Inscrito';
    }

    if (camper.estado !== 'Inscrito') {
        console.log('⚠ El camper debe estar en estado "Inscrito" o "En proceso de ingreso"');
        return;
    }

    const notaTeorica = await askNumberInRange('Nota teórica (0-100): ', 0, 100);
    const notaPractica = await askNumberInRange('Nota práctica (0-100): ', 0, 100);

    const promedio = (notaTeorica + notaPractica) / 2;
    camper.notaInicial = { teorica: notaTeorica, practica: notaPractica, promedio };

    if (promedio >= 60) {
        camper.estado = 'Aprobado';
        console.log(`✓ Camper aprobado con nota: ${promedio.toFixed(2)}`);
    } else {
        console.log(`⚠ Camper no aprobó. Nota: ${promedio.toFixed(2)}`);
    }

    saveData();
}

module.exports = {
    registerCamper,
    listCampersByStatus,
    registerInitialGrade
};
