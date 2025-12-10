/* filepath: /home/shreeram/Desktop/PAGP/static/js/form-handler.js */
class FormHandler {
    constructor(formId, onSubmit) {
        this.form = document.getElementById(formId);
        this.submitBtn = this.form.querySelector('button[type="submit"]');
        this.onSubmit = onSubmit;
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    async handleSubmit(e) {
        e.preventDefault();
        this.submitBtn.disabled = true;

        const formData = {
            model: this.form.querySelector('#model').value,
            epochs: parseInt(this.form.querySelector('#epochs').value),
            batch_size: parseInt(this.form.querySelector('#batch_size').value)
        };

        try {
            await this.onSubmit(formData);
        } finally {
            this.submitBtn.disabled = false;
        }
    }
}