async function registerModuleGrade({ data, askRequiredText, askNumberInRange, saveData }) {
    console.log('\n=== REGISTRAR NOTAS DE MÓDULO ===');

    const camperId = await askRequiredText('ID del camper: ');
    const enrollment = data.enrollments.find(e => e.camperId === camperId);
    if (!enrollment) {
        console.log('⚠ El camper no está matriculado');
        return;
    }

    const moduloNombre = await askRequiredText('Nombre del módulo: ');
    const notaTeorica = await askNumberInRange('Nota teórica (0-100): ', 0, 100);
    const notaPractica = await askNumberInRange('Nota práctica (0-100): ', 0, 100);
    const quizes = await askNumberInRange('Nota quizes y trabajos (0-100): ', 0, 100);

    const notaFinal = (notaTeorica * 0.30) + (notaPractica * 0.60) + (quizes * 0.10);

    data.grades.push({
        id: Date.now().toString(),
        camperId,
        enrollmentId: enrollment.id,
        moduloNombre,
        notaTeorica,
        notaPractica,
        quizes,
        notaFinal,
        aprobado: notaFinal >= 60,
        fecha: new Date().toISOString()
    });

    const camper = data.campers.find(c => c.id === camperId);
    if (camper) {
        if (notaFinal < 60) {
            camper.riesgo = 'Alto';
            console.log('⚠ Camper en riesgo alto por bajo rendimiento');
        } else if (camper.riesgo === 'Alto') {
            camper.riesgo = 'Bajo';
        }
    }

    saveData();
    console.log(`✓ Nota registrada. Nota final: ${notaFinal.toFixed(2)} - ${notaFinal >= 60 ? 'APROBADO' : 'REPROBADO'}`);
}

async function listHighRiskCampers({ data }) {
    console.log('\n=== CAMPERS EN RIESGO ALTO ===');
    const highRisk = data.campers.filter(c => c.riesgo === 'Alto');

    if (highRisk.length === 0) {
        console.log('No hay campers en riesgo alto');
        return;
    }

    highRisk.forEach((camper, index) => {
        console.log(`\n${index + 1}. ${camper.nombres} ${camper.apellidos}`);
        console.log(`   ID: ${camper.id}`);
        console.log(`   Estado: ${camper.estado}`);
    });
}

async function listLowPerformanceCampers({ data }) {
    console.log('\n=== CAMPERS CON BAJO RENDIMIENTO (NOTA < 60) ===');

    const failedGrades = data.grades.filter(g => g.notaFinal < 60);
    if (failedGrades.length === 0) {
        console.log('No hay campers con bajo rendimiento en módulos');
        return;
    }

    const byCamper = {};
    failedGrades.forEach(grade => {
        if (!byCamper[grade.camperId]) {
            const camper = data.campers.find(c => c.id === grade.camperId);
            byCamper[grade.camperId] = {
                nombre: camper ? `${camper.nombres} ${camper.apellidos}` : 'Camper no encontrado',
                modulosPerdidos: []
            };
        }

        byCamper[grade.camperId].modulosPerdidos.push({
            modulo: grade.moduloNombre,
            nota: grade.notaFinal
        });
    });

    Object.entries(byCamper).forEach(([camperId, info], index) => {
        console.log(`\n${index + 1}. ${info.nombre}`);
        console.log(`   ID: ${camperId}`);
        info.modulosPerdidos.forEach((m, i) => {
            console.log(`   ${i + 1}) ${m.modulo} -> ${m.nota.toFixed(2)}`);
        });
    });
}

async function moduleStatistics({ data }) {
    console.log('\n=== ESTADÍSTICAS POR MÓDULO ===');

    const modules = {};

    data.grades.forEach(grade => {
        const enrollment = data.enrollments.find(e => e.id === grade.enrollmentId);
        const routeName = enrollment ? enrollment.routeNombre : 'Sin ruta';
        const trainerName = enrollment ? enrollment.trainerNombre : 'Sin trainer';
        const key = `${grade.moduloNombre} | ${routeName} | ${trainerName}`;

        if (!modules[key]) {
            modules[key] = { aprobados: 0, reprobados: 0 };
        }

        if (grade.aprobado) modules[key].aprobados++;
        else modules[key].reprobados++;
    });

    if (Object.keys(modules).length === 0) {
        console.log('No hay notas registradas para mostrar estadísticas');
        return;
    }

    for (const moduleName in modules) {
        console.log(`\n${moduleName}:`);
        console.log(`  Aprobados: ${modules[moduleName].aprobados}`);
        console.log(`  Reprobados: ${modules[moduleName].reprobados}`);
    }
}

module.exports = {
    registerModuleGrade,
    listHighRiskCampers,
    listLowPerformanceCampers,
    moduleStatistics
};
