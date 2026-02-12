async function registerTrainer({ data, askRequiredText, saveData }) {
    console.log('\n=== REGISTRAR NUEVO TRAINER ===');

    const id = await askRequiredText('ID del trainer: ');
    const exists = data.trainers.some(t => t.id === id);
    if (exists) {
        console.log('⚠ Ya existe un trainer con ese ID');
        return;
    }

    const nombres = await askRequiredText('Nombres: ');
    const apellidos = await askRequiredText('Apellidos: ');
    const especialidad = await askRequiredText('Especialidad: ');

    data.trainers.push({
        id,
        nombres,
        apellidos,
        especialidad,
        horario: [],
        rutasAsignadas: []
    });

    saveData();
    console.log('✓ Trainer registrado exitosamente');
}

async function listTrainers({ data }) {
    console.log('\n=== TRAINERS REGISTRADOS ===');

    if (data.trainers.length === 0) {
        console.log('No hay trainers registrados');
        return;
    }

    data.trainers.forEach((trainer, index) => {
        console.log(`\n${index + 1}. ${trainer.nombres} ${trainer.apellidos}`);
        console.log(`   ID: ${trainer.id}`);
        console.log(`   Especialidad: ${trainer.especialidad}`);
        console.log(`   Rutas asignadas: ${trainer.rutasAsignadas.length}`);
    });
}

module.exports = {
    registerTrainer,
    listTrainers
};
