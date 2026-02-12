async function enrollCamper({ data, askRequiredText, question, saveData }) {
    console.log('\n=== MATRICULAR CAMPER ===');

    const approvedCampers = data.campers.filter(c => c.estado === 'Aprobado');
    if (approvedCampers.length === 0) {
        console.log('⚠ No hay campers en estado "Aprobado" para matricular');
        return;
    }

    console.log('\nCampers aprobados disponibles para matrícula:');
    approvedCampers.forEach((c, index) => {
        console.log(`${index + 1}. ${c.id} - ${c.nombres} ${c.apellidos}`);
    });

    const camperId = await askRequiredText('ID del camper: ');
    const camper = data.campers.find(c => c.id === camperId);

    if (!camper) {
        console.log('⚠ Camper no encontrado');
        return;
    }

    if (camper.estado !== 'Aprobado') {
        console.log(`⚠ El camper debe estar en estado "Aprobado". Estado actual: "${camper.estado}"`);
        return;
    }

    const alreadyEnrolled = data.enrollments.some(e => e.camperId === camperId);
    if (alreadyEnrolled) {
        console.log('⚠ El camper ya tiene una matrícula activa');
        return;
    }

    if (data.routes.length === 0) {
        console.log('⚠ No hay rutas registradas');
        return;
    }

    if (data.trainers.length === 0) {
        console.log('⚠ No hay trainers registrados');
        return;
    }

    console.log('\nRutas disponibles:');
    data.routes.forEach((route, index) => {
        console.log(`${index + 1}. ${route.nombre}`);
    });

    const routeIndex = parseInt(await question('Seleccione ruta (número): '), 10) - 1;
    const route = data.routes[routeIndex];
    if (!route) {
        console.log('⚠ Ruta no válida');
        return;
    }

    console.log('\nTrainers disponibles:');
    data.trainers.forEach((trainer, index) => {
        console.log(`${index + 1}. ${trainer.nombres} ${trainer.apellidos}`);
    });

    const trainerIndex = parseInt(await question('Seleccione trainer (número): '), 10) - 1;
    const trainer = data.trainers[trainerIndex];
    if (!trainer) {
        console.log('⚠ Trainer no válido');
        return;
    }

    const fechaInicio = await askRequiredText('Fecha de inicio (YYYY-MM-DD): ');
    const fechaFin = await askRequiredText('Fecha de finalización (YYYY-MM-DD): ');
    const salon = await askRequiredText('Salón de entrenamiento: ');

    const sameSalon = data.enrollments.filter(e => e.salon.toLowerCase() === salon.toLowerCase());
    if (sameSalon.length >= 33) {
        console.log('⚠ El salón ya alcanzó su capacidad máxima de 33 campers');
        return;
    }

    const sameRoute = data.enrollments.filter(e => e.routeId === route.id);
    if (sameRoute.length >= 33) {
        console.log('⚠ La ruta ya alcanzó su capacidad máxima de 33 campers');
        return;
    }

    data.enrollments.push({
        id: Date.now().toString(),
        camperId: camper.id,
        camperNombre: `${camper.nombres} ${camper.apellidos}`,
        routeId: route.id,
        routeNombre: route.nombre,
        trainerId: trainer.id,
        trainerNombre: `${trainer.nombres} ${trainer.apellidos}`,
        fechaInicio,
        fechaFin,
        salon
    });

    camper.estado = 'Cursando';
    if (!trainer.rutasAsignadas.includes(route.id)) {
        trainer.rutasAsignadas.push(route.id);
    }

    saveData();
    console.log('✓ Matrícula registrada exitosamente');
}

async function listEnrollmentsByRoute({ data }) {
    console.log('\n=== CAMPERS Y TRAINERS POR RUTA ===');

    data.routes.forEach(route => {
        console.log(`\n--- ${route.nombre} ---`);
        const enrollments = data.enrollments.filter(e => e.routeId === route.id);

        if (enrollments.length === 0) {
            console.log('No hay matrículas en esta ruta');
            return;
        }

        enrollments.forEach(enrollment => {
            console.log(`Camper: ${enrollment.camperNombre}`);
            console.log(`Trainer: ${enrollment.trainerNombre}`);
            console.log(`Salón: ${enrollment.salon}`);
            console.log('---');
        });
    });
}

module.exports = {
    enrollCamper,
    listEnrollmentsByRoute
};
