async function autenticarRol(rolClave, rolNombre, data, clavesPorDefecto, question, pauseContinue) {
    const maxIntentos = 3;
    const claveEsperada = data.auth?.[rolClave] || clavesPorDefecto[rolClave];

    for (let intento = 1; intento <= maxIntentos; intento++) {
        const password = await question(`Contraseña de ${rolNombre}: `);
        if (password === claveEsperada) {
            return true;
        }

        const restantes = maxIntentos - intento;
        if (restantes > 0) {
            console.log(`⚠ Contraseña incorrecta. Intentos restantes: ${restantes}`);
        }
    }

    console.log('⚠ Acceso denegado. Regresando al menú principal.');
    await pauseContinue();
    return false;
}

module.exports = {
    autenticarRol
};
