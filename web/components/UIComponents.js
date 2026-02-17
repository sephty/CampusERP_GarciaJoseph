/**
 * UIComponents - Reusable UI components and utilities
 */

// ==================== MODAL ====================

export function showModal(title, content, buttons = [], modalEl, closeModalFn) {
    const modal = modalEl || document.getElementById('modal');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = content;
    
    const footer = document.getElementById('modal-footer');
    footer.innerHTML = buttons.map(btn => 
        `<button class="btn ${btn.class}" id="modal-btn-${btn.text.toLowerCase().replace(/\s/g, '-')}">${btn.text}</button>`
    ).join('');

    buttons.forEach(btn => {
        const btnEl = document.getElementById(`modal-btn-${btn.text.toLowerCase().replace(/\s/g, '-')}`);
        if (btnEl && btn.action) {
            btnEl.addEventListener('click', btn.action);
        }
    });

    modal.classList.remove('hidden');
    return modal;
}

export function closeModal(modalEl) {
    const modal = modalEl || document.getElementById('modal');
    modal.classList.add('hidden');
}

// ==================== TOAST ====================

export function showToast(message, type = 'info', containerEl) {
    const container = containerEl || document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span>${getToastIcon(type)}</span>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function getToastIcon(type) {
    const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
    return icons[type] || icons.info;
}

// ==================== BADGE ====================

export function getStatusBadgeClass(status) {
    const classes = {
        'Inscrito': 'badge-info',
        'Aprobado': 'badge-success',
        'Cursando': 'badge-info',
        'Graduado': 'badge-success',
        'Expulsado': 'badge-danger',
        'Retirado': 'badge-secondary',
        'En proceso de ingreso': 'badge-warning'
    };
    return classes[status] || 'badge-secondary';
}

// ==================== TABLE ====================

export function createTable(headers, rows, actions = null) {
    if (rows.length === 0) {
        return `<div class="table-empty"><p>No hay datos disponibles</p></div>`;
    }

    return `
        <table class="table">
            <thead>
                <tr>
                    ${headers.map(h => `<th>${h}</th>`).join('')}
                    ${actions ? '<th>Acciones</th>' : ''}
                </tr>
            </thead>
            <tbody>
                ${rows.map(row => `
                    <tr>
                        ${row.cells.map((cell, i) => `<td>${cell}</td>`).join('')}
                        ${actions ? `<td class="table-actions">${actions(row)}</td>` : ''}
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// ==================== FORM ====================

export function createFormGroup(label, inputId, inputType = 'text', options = {}) {
    const { value = '', required = false, placeholder = '', readonly = false, selectOptions = null } = options;
    
    let inputHtml;
    if (selectOptions) {
        inputHtml = `
            <select id="${inputId}" name="${inputId}" ${required ? 'required' : ''}>
                ${selectOptions.map(opt => `<option value="${opt.value}" ${opt.value === value ? 'selected' : ''}>${opt.label}</option>`).join('')}
            </select>
        `;
    } else {
        inputHtml = `<input type="${inputType}" id="${inputId}" name="${inputId}" value="${value}" ${required ? 'required' : ''} ${placeholder ? `placeholder="${placeholder}"` : ''} ${readonly ? 'readonly' : ''}>`;
    }
    
    return `
        <div class="form-group">
            <label for="${inputId}">${label}${required ? ' *' : ''}</label>
            ${inputHtml}
        </div>
    `;
}

export function createFormRow(...formGroups) {
    return `<div class="form-row">${formGroups.join('')}</div>`;
}

// ==================== SEARCH BAR ====================

export function createSearchBar(inputId, placeholder = 'Buscar...', buttons = []) {
    return `
        <div class="search-bar">
            <input type="text" class="search-input" id="${inputId}" placeholder="${placeholder}">
            ${buttons.map(btn => `<button class="btn ${btn.class}" id="${btn.id}" ${btn.disabled ? 'disabled' : ''}>${btn.text}</button>`).join('')}
        </div>
    `;
}

// ==================== CARDS ====================

export function createStatCard(value, label) {
    return `
        <div class="card stat-card">
            <h3>${value}</h3>
            <p>${label}</p>
        </div>
    `;
}

export function createCardGrid(cards) {
    return `<div class="card-grid">${cards.join('')}</div>`;
}

// ==================== EXPORT ====================

export const UI = {
    showModal,
    closeModal,
    showToast,
    getStatusBadgeClass,
    createTable,
    createFormGroup,
    createFormRow,
    createSearchBar,
    createStatCard,
    createCardGrid
};

export default UI;