// admin.js - Funcionalidades específicas para administradores

class AdminManager {
    constructor() {
        this.init();
    }

    init() {
        this.checkAdminAccess();
        this.initCharts();
        this.initDataTables();
        this.initModals();
        this.initFormValidations();
        this.initFileUploads();
        this.initSearchFilters();
        this.initExportFunctions();
    }

    checkAdminAccess() {
        const user = JSON.parse(localStorage.getItem('usuario'));
        if (!user || user.rol !== 'admin') {
            alert('Acceso restringido a administradores');
            window.location.href = '../pages/login.html';
            return false;
        }
        return true;
    }

    initCharts() {
        // Inicializar gráficos si existen
        const chartContainers = document.querySelectorAll('.chart-container');
        if (chartContainers.length > 0 && typeof Chart !== 'undefined') {
            chartContainers.forEach(container => {
                const ctx = container.querySelector('canvas');
                if (ctx) {
                    const chartType = container.getAttribute('data-chart-type') || 'line';
                    const chartData = JSON.parse(container.getAttribute('data-chart-data') || '{}');
                    
                    this.createChart(ctx, chartType, chartData);
                }
            });
        }
    }

    createChart(ctx, type, data) {
        const defaultColors = [
            '#e74c3c', '#3498db', '#2ecc71', '#f39c12', 
            '#9b59b6', '#1abc9c', '#34495e', '#e67e22'
        ];

        const defaultData = {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
            datasets: [{
                label: 'Visitas',
                data: [65, 59, 80, 81, 56, 55, 40, 75, 90, 100, 85, 95],
                backgroundColor: 'rgba(52, 152, 219, 0.2)',
                borderColor: 'rgba(52, 152, 219, 1)',
                borderWidth: 2,
                tension: 0.4
            }]
        };

        const config = {
            type: type,
            data: data || defaultData,
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            drawBorder: false
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        };

        return new Chart(ctx, config);
    }

    initDataTables() {
        // Inicializar DataTables si la librería está cargada
        if (typeof $.fn.DataTable !== 'undefined') {
            $('.data-table').each(function() {
                const table = $(this);
                const options = {
                    language: {
                        url: '//cdn.datatables.net/plug-ins/1.13.6/i18n/es-ES.json'
                    },
                    responsive: true,
                    pageLength: 25,
                    order: [[0, 'desc']],
                    dom: '<"table-header"lf>rt<"table-footer"ip>',
                    initComplete: function() {
                        // Agregar botones de acción
                        const api = this.api();
                        api.columns().every(function() {
                            const column = this;
                            if (column.footer()) {
                                $(column.footer()).html('<input type="text" placeholder="Buscar..." />');
                                
                                $('input', column.footer()).on('keyup change', function() {
                                    if (column.search() !== this.value) {
                                        column.search(this.value).draw();
                                    }
                                });
                            }
                        });
                    }
                };

                // Configuraciones específicas por tipo de tabla
                if (table.hasClass('users-table')) {
                    options.columnDefs = [
                        { targets: [7], orderable: false, searchable: false }
                    ];
                }

                table.DataTable(options);
            });
        }
    }

    initModals() {
        // Inicializar modales de Bootstrap si están disponibles
        if (typeof bootstrap !== 'undefined') {
            document.querySelectorAll('[data-bs-toggle="modal"]').forEach(trigger => {
                trigger.addEventListener('click', function() {
                    const target = this.getAttribute('data-bs-target');
                    const modal = document.querySelector(target);
                    if (modal) {
                        const bsModal = new bootstrap.Modal(modal);
                        bsModal.show();
                    }
                });
            });
        }

        // Modales personalizados
        document.querySelectorAll('[data-modal]').forEach(trigger => {
            trigger.addEventListener('click', () => {
                const modalId = trigger.getAttribute('data-modal');
                this.openModal(modalId);
            });
        });

        // Cerrar modales
        document.querySelectorAll('.close-modal').forEach(button => {
            button.addEventListener('click', () => {
                this.closeModal(button.closest('.modal'));
            });
        });
    }

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            
            // Enfocar el primer campo input
            const firstInput = modal.querySelector('input, select, textarea');
            if (firstInput) firstInput.focus();
        }
    }

    closeModal(modal) {
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    }

    initFormValidations() {
        document.querySelectorAll('.admin-form').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                if (this.validateForm(form)) {
                    this.submitForm(form);
                }
            });
        });
    }

    validateForm(form) {
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');
        
        requiredFields.forEach(field => {
            const errorElement = field.nextElementSibling?.classList.contains('error-message') 
                ? field.nextElementSibling 
                : null;
            
            if (!field.value.trim()) {
                isValid = false;
                field.classList.add('error');
                
                if (!errorElement) {
                    const error = document.createElement('div');
                    error.className = 'error-message';
                    error.textContent = 'Este campo es requerido';
                    field.parentNode.insertBefore(error, field.nextSibling);
                }
            } else {
                field.classList.remove('error');
                if (errorElement) errorElement.remove();
                
                // Validaciones específicas
                if (field.type === 'email' && !field.value.endsWith('.com')) {
                    isValid = false;
                    this.showFieldError(field, 'El email debe terminar en .com');
                }
                
                if (field.type === 'password' && field.value.length < 6) {
                    isValid = false;
                    this.showFieldError(field, 'La contraseña debe tener al menos 6 caracteres');
                }
            }
        });
        
        return isValid;
    }

    showFieldError(field, message) {
        field.classList.add('error');
        
        const existingError = field.nextElementSibling?.classList.contains('error-message')
            ? field.nextElementSibling
            : null;
            
        if (existingError) {
            existingError.textContent = message;
        } else {
            const error = document.createElement('div');
            error.className = 'error-message';
            error.textContent = message;
            field.parentNode.insertBefore(error, field.nextSibling);
        }
    }

    async submitForm(form) {
        const formData = new FormData(form);
        const submitBtn = form.querySelector('[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Mostrar estado de carga
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
        submitBtn.disabled = true;
        
        try {
            // En una implementación real, aquí harías una petición al backend
            const response = await this.mockApiRequest(form.action || '/api/submit', {
                method: form.method || 'POST',
                body: Object.fromEntries(formData)
            });
            
            if (response.success) {
                this.showNotification('Operación exitosa', 'success');
                form.reset();
                
                // Cerrar modal si está dentro de uno
                const modal = form.closest('.modal');
                if (modal) this.closeModal(modal);
                
                // Recargar datos si es necesario
                if (form.classList.contains('refresh-on-success')) {
                    this.refreshData();
                }
            } else {
                throw new Error(response.message || 'Error en la operación');
            }
        } catch (error) {
            this.showNotification(error.message, 'error');
            console.error('Form submission error:', error);
        } finally {
            // Restaurar botón
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    initFileUploads() {
        document.querySelectorAll('.file-upload').forEach(upload => {
            const input = upload.querySelector('input[type="file"]');
            const label = upload.querySelector('.file-label');
            const preview = upload.querySelector('.file-preview');
            
            if (input && label) {
                input.addEventListener('change', function() {
                    const fileName = this.files[0]?.name || 'No se seleccionó ningún archivo';
                    label.textContent = fileName;
                    
                    // Mostrar preview para imágenes
                    if (preview && this.files[0]?.type.startsWith('image/')) {
                        const reader = new FileReader();
                        reader.onload = function(e) {
                            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                            preview.style.display = 'block';
                        };
                        reader.readAsDataURL(this.files[0]);
                    }
                });
            }
        });
    }

    initSearchFilters() {
        document.querySelectorAll('.search-filter').forEach(filter => {
            const input = filter.querySelector('input');
            const select = filter.querySelector('select');
            
            if (input) {
                input.addEventListener('input', debounce(() => {
                    this.filterTable(filter);
                }, 300));
            }
            
            if (select) {
                select.addEventListener('change', () => {
                    this.filterTable(filter);
                });
            }
        });
    }

    filterTable(filter) {
        const tableId = filter.getAttribute('data-table');
        const table = document.getElementById(tableId);
        
        if (table && typeof $.fn.DataTable !== 'undefined') {
            const dataTable = $(table).DataTable();
            dataTable.draw();
        }
    }

    initExportFunctions() {
        document.querySelectorAll('.export-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const format = btn.getAttribute('data-format') || 'csv';
                const tableId = btn.getAttribute('data-table');
                
                if (tableId) {
                    this.exportTable(tableId, format);
                } else {
                    this.exportData(format);
                }
            });
        });
    }

    exportTable(tableId, format = 'csv') {
        const table = document.getElementById(tableId);
        if (!table) return;
        
        if (format === 'csv') {
            this.exportToCSV(table);
        } else if (format === 'excel') {
            this.exportToExcel(table);
        } else if (format === 'pdf') {
            this.exportToPDF(table);
        }
    }

    exportToCSV(table) {
        let csv = [];
        const rows = table.querySelectorAll('tr');
        
        for (let row of rows) {
            const rowData = [];
            const cols = row.querySelectorAll('td, th');
            
            for (let col of cols) {
                // Limpiar texto
                let text = col.textContent.replace(/(\r\n|\n|\r)/gm, '').replace(/(\s\s)/gm, ' ');
                // Escapar comillas
                text = text.replace(/"/g, '""');
                // Agregar comillas si contiene coma
                if (text.includes(',')) text = `"${text}"`;
                rowData.push(text);
            }
            
            csv.push(rowData.join(','));
        }
        
        const csvContent = csv.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        this.downloadFile(blob, 'export.csv');
    }

    exportToExcel(table) {
        // Implementación básica - en una app real usarías una librería como SheetJS
        this.exportToCSV(table); // Fallback a CSV
    }

    exportToPDF(table) {
        // Implementación básica - en una app real usarías una librería como jsPDF
        alert('Exportar a PDF requiere librerías adicionales');
    }

    downloadFile(blob, filename) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    async mockApiRequest(url, options) {
        // Simular petición API
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    message: 'Operación completada exitosamente',
                    data: options.body
                });
            }, 1500);
        });
    }

    showNotification(message, type = 'info') {
        if (typeof showNotification === 'function') {
            showNotification(message, type);
        } else {
            alert(message);
        }
    }

    refreshData() {
        // Recargar DataTables
        if (typeof $.fn.DataTable !== 'undefined') {
            $('.data-table').DataTable().ajax.reload();
        }
        
        // Recargar gráficos
        this.initCharts();
    }
}

// Helper para debounce
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Inicializar AdminManager
const adminManager = new AdminManager();
window.adminManager = adminManager;

// Estilos para admin
const adminStyles = document.createElement('style');
adminStyles.textContent = `
    .admin-form .error {
        border-color: #e74c3c !important;
    }
    
    .error-message {
        color: #e74c3c;
        font-size: 0.85rem;
        margin-top: 5px;
    }
    
    .file-upload {
        border: 2px dashed #ddd;
        border-radius: var(--border-radius);
        padding: 2rem;
        text-align: center;
        cursor: pointer;
        transition: border-color 0.3s ease;
    }
    
    .file-upload:hover {
        border-color: #3498db;
    }
    
    .file-upload input[type="file"] {
        display: none;
    }
    
    .file-label {
        display: block;
        margin-bottom: 1rem;
        color: #666;
    }
    
    .file-preview {
        display: none;
        margin-top: 1rem;
    }
    
    .file-preview img {
        max-width: 100%;
        max-height: 200px;
        border-radius: 4px;
    }
    
    .table-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
        flex-wrap: wrap;
        gap: 1rem;
    }
    
    .table-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 1rem;
        flex-wrap: wrap;
        gap: 1rem;
    }
    
    .dataTables_wrapper {
        width: 100%;
    }
    
    .chart-container {
        position: relative;
        height: 300px;
        margin-bottom: 2rem;
    }
    
    @media (max-width: 768px) {
        .chart-container {
            height: 250px;
        }
        
        .table-header,
        .table-footer {
            flex-direction: column;
            align-items: stretch;
        }
    }
`;
document.head.appendChild(adminStyles);