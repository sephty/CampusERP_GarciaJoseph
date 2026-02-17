/**
 * AuthService - Authentication management class
 * Handles login, logout, and session management
 */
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

    /**
     * Authenticate user with role and password
     * @param {string} role - User role
     * @param {string} password - User password
     * @returns {Object} Result with success status and message
     */
    login(role, password) {
        // Validate inputs
        if (!role || !password) {
            return {
                success: false,
                message: 'Por favor seleccione un rol e ingrese la contraseña.'
            };
        }

        // Get stored passwords or use defaults
        const storedAuth = this.store.getAll('auth');
        const passwords = { ...this.defaultPasswords, ...storedAuth };
        
        // Check password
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

    /**
     * Logout current user
     */
    logout() {
        localStorage.removeItem(this.sessionKey);
    }

    /**
     * Get current session
     * @returns {Object|null} Current session or null
     */
    getSession() {
        try {
            const session = localStorage.getItem(this.sessionKey);
            return session ? JSON.parse(session) : null;
        } catch (error) {
            return null;
        }
    }

    /**
     * Set session in localStorage
     * @param {Object} session - Session object
     */
    setSession(session) {
        localStorage.setItem(this.sessionKey, JSON.stringify(session));
    }

    /**
     * Check if user is authenticated
     * @returns {boolean} True if authenticated
     */
    isAuthenticated() {
        return this.getSession() !== null;
    }

    /**
     * Get current user role
     * @returns {string|null} Current role or null
     */
    getCurrentRole() {
        const session = this.getSession();
        return session ? session.role : null;
    }

    /**
     * Check if current user has a specific role
     * @param {string} role - Role to check
     * @returns {boolean} True if user has the role
     */
    hasRole(role) {
        const currentRole = this.getCurrentRole();
        return currentRole === role;
    }

    /**
     * Check if current user has any of the specified roles
     * @param {Array} roles - Array of roles to check
     * @returns {boolean} True if user has any of the roles
     */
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

        // Validate new password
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

    /**
     * Get all available roles
     * @returns {Array} Array of role objects
     */
    getRoles() {
        return [
            { value: 'coordinador', label: 'Coordinador Académico' },
            { value: 'trainer', label: 'Trainer' },
            { value: 'camper', label: 'Camper' }
        ];
    }

    /**
     * Get role display name
     * @param {string} role - Role key
     * @returns {string} Role display name
     */
    getRoleName(role) {
        return this.roleNames[role] || role;
    }

    /**
     * Require authentication - throws if not authenticated
     * @throws {Error} If not authenticated
     */
    requireAuth() {
        if (!this.isAuthenticated()) {
            throw new Error('Authentication required');
        }
    }

    /**
     * Require specific role - throws if not authorized
     * @param {string} role - Required role
     * @throws {Error} If not authorized
     */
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