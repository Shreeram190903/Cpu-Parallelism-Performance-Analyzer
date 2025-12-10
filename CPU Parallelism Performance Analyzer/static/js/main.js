/* filepath: /home/shreeram/Desktop/PAGP/static/js/main.js */
class App {
    constructor() {
        this.loadingSection = document.getElementById('loadingSection');
        this.resultsRenderer = new ResultsRenderer('resultsSection');
        this.formHandler = new FormHandler('trainingForm', (data) => this.submitTraining(data));
    }

    async submitTraining(formData) {
        this.showLoading(true);

        try {
            const response = await fetch('/api/train', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (response.ok) {
                this.resultsRenderer.render(result);
            } else {
                alert('Training failed: ' + (result.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Training error:', error);
            alert('Training failed: ' + error.message);
        } finally {
            this.showLoading(false);
        }
    }

    showLoading(show) {
        this.loadingSection.style.display = show ? 'block' : 'none';
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new App();
});