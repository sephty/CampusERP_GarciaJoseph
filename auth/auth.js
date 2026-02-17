// AuthService - Manejo de autenticación y sesión
class AuthService {
    constructor(store) {
        this.store = store;
        this.sessionKey = 'erp_session';
        this.maxAttempts = 3;
        this.defaultPasswords = {
            coordinador: 'coord123',
            trainer: 'trainer123',
            camper: 'camper123'
        };
        this.roleNames = {
            coordinador: 'Coordinador Académico',
            trainer: 'Trainer',
            camper: 'Camper'
        };
    }

    // Autenticar usuario por rol y contraseña
    login(role, password) {
        // Validar entradas
        if (!role || !password) {
            return {
                success: false,
                message: 'Por favor seleccione un rol e ingrese la contraseña.'
            };
        }

        // Obtener contraseñas guardadas o usar las predeterminadas
        const storedAuth = this.store.getAll('auth');
        const passwords = { ...this.defaultPasswords, ...storedAuth };
        
        // Verificar contraseña
        const expectedPassword = passwords[role];
        
        if (password === expectedPassword) {
            // Create session
            const session = {
                role: role,
                roleName: this.roleNames[role],
                loginTime: new Date().toISOString()
            };
            
            this.setSession(session);
            
            return {
                success: true,
                message: `Bienvenido, ${session.roleName}!`,
                session: session
            };
        }

        return {
            success: false,
            message: 'Contraseña incorrecta. Por favor intente nuevamente.'
        };
    }

    // Cerrar sesión
    logout() {
        localStorage.removeItem(this.sessionKey);
    }

    // Obtener la sesión actual
    getSession() {
        try {
            const session = localStorage.getItem(this.sessionKey);
            return session ? JSON.parse(session) : null;
        } catch (error) {
            return null;
        }
    }

    // Guardar sesión en localStorage
    setSession(session) {
        localStorage.setItem(this.sessionKey, JSON.stringify(session));
    }

    // Verificar si hay sesión activa
    isAuthenticated() {
        return this.getSession() !== null;
    }

    // Obtener el rol actual
    getCurrentRole() {
        const session = this.getSession();
        return session ? session.role : null;
    }

    // Verificar si el usuario tiene un rol específico
    hasRole(role) {
        const currentRole = this.getCurrentRole();
        return currentRole === role;
    }

    // Verificar si el usuario tiene alguno de los roles indicados
    hasAnyRole(roles) {
        const currentRole = this.getCurrentRole();
        return roles.includes(currentRole);
    }

    /**
     * Change password for a role
     * @param {string} role - Role to change password for
     * @param {string} currentPassword - Current password
     * @param {string} newPassword - New password
     * @returns {Object} Result with success status
     */
    changePassword(role, currentPassword, newPassword) {
        const storedAuth = this.store.getAll('auth');
        const passwords = { ...this.defaultPasswords, ...storedAuth };

        // Verify current password
        if (passwords[role] !== currentPassword) {
            return {
                success: false,
                message: 'La contraseña actual es incorrecta.'
            };
        }

        // Validar nueva contraseña
        if (!newPassword || newPassword.length < 4) {
            return {
                success: false,
                message: 'La nueva contraseña debe tener al menos 4 caracteres.'
            };
        }

        // Update password
        passwords[role] = newPassword;
        this.store.save('auth', passwords);

        return {
            success: true,
            message: 'Contraseña actualizada exitosamente.'
        };
    }

    // Obtener roles disponibles
    getRoles() {
        return [
            { value: 'coordinador', label: 'Coordinador Académico' },
            { value: 'trainer', label: 'Trainer' },
            { value: 'camper', label: 'Camper' }
        ];
    }

    // Obtener nombre mostrado para un rol
    getRoleName(role) {
        return this.roleNames[role] || role;
    }

    // Exigir autenticación
    requireAuth() {
        if (!this.isAuthenticated()) {
            throw new Error('Authentication required');
        }
    }

    // Exigir un rol específico
    requireRole(role) {
        this.requireAuth();
        if (!this.hasRole(role)) {
            throw new Error(`Role '${role}' required`);
        }
    }
}

// Export for ES6 modules
export { AuthService };
export default AuthService;