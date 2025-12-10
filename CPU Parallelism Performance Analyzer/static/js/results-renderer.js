/* filepath: /home/shreeram/Desktop/PAGP/static/js/results-renderer.js */
class ResultsRenderer {
    constructor(resultsSelector) {
        this.resultsSection = document.getElementById(resultsSelector);
        this.charts = {};
    }

    render(result) {
        const html = this.buildResultsHTML(result);
        this.resultsSection.innerHTML = html;
        this.resultsSection.style.display = 'block';
        this.initCharts(result);
    }

    buildResultsHTML(result) {
        const speedupText = result.speedup > 1 
            ? '(Threading is faster)' 
            : result.speedup < 1 
            ? '(Threading is slower)' 
            : '(Equal performance)';
        
        const speedupClass = result.speedup > 1 ? '' : 'slower';

        return `
            <div class="speedup-box ${speedupClass}">
                Speedup: ${result.speedup.toFixed(2)}x ${speedupText}
            </div>

            <div class="stats-grid">
                ${this.buildStatsBox('Without Threading', result.without_threading)}
                ${this.buildStatsBox('With Threading', result.with_threading, true)}
            </div>

            <div class="charts-grid">
                <div class="chart-wrapper">
                    <canvas id="lossChart"></canvas>
                </div>
                <div class="chart-wrapper">
                    <canvas id="accuracyChart"></canvas>
                </div>
                <div class="chart-wrapper full-width">
                    <canvas id="batchTimeChart"></canvas>
                </div>
                <div class="chart-wrapper full-width">
                    <canvas id="totalTimeChart"></canvas>
                </div>
            </div>
        `;
    }

    buildStatsBox(title, data, isThreading = false) {
        const className = isThreading ? 'with-threading' : '';
        return `
            <div class="stats-box ${className}">
                <h3>${title}</h3>
                <div class="stat-item">
                    <span class="stat-label">Total Time:</span>
                    <span class="stat-value">${data.total_time.toFixed(2)}s</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Num Threads:</span>
                    <span class="stat-value">${data.num_threads}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Model:</span>
                    <span class="stat-value">${data.model_name.toUpperCase()}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Epochs:</span>
                    <span class="stat-value">${data.epochs}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Final Loss:</span>
                    <span class="stat-value">${data.epoch_losses[data.epoch_losses.length - 1].toFixed(4)}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Final Accuracy:</span>
                    <span class="stat-value">${data.epoch_accuracies[data.epoch_accuracies.length - 1].toFixed(2)}%</span>
                </div>
            </div>
        `;
    }

    initCharts(result) {
        this.createLossChart(result);
        this.createAccuracyChart(result);
        this.createBatchTimeChart(result);
        this.createTotalTimeChart(result);
    }

    createLossChart(result) {
        const ctx = document.getElementById('lossChart').getContext('2d');
        const labels = Array.from({length: result.without_threading.epoch_losses.length}, (_, i) => `Epoch ${i+1}`);
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Without Threading',
                        data: result.without_threading.epoch_losses,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.4,
                        borderWidth: 2
                    },
                    {
                        label: 'With Threading',
                        data: result.with_threading.epoch_losses,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4,
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: { 
                    legend: { position: 'top', labels: { color: '#f1f5f9', font: { size: 12, weight: 'bold' } } },
                    title: { display: true, text: 'Training Loss Comparison', color: '#f1f5f9', font: { size: 14, weight: 'bold' } }
                },
                scales: { 
                    x: { 
                        ticks: { color: '#f1f5f9', font: { size: 11 } },
                        title: { display: true, text: 'Epochs', color: '#f1f5f9', font: { size: 12, weight: 'bold' } },
                        grid: { color: 'rgba(99, 102, 241, 0.1)' }
                    },
                    y: { 
                        beginAtZero: true,
                        ticks: { color: '#f1f5f9', font: { size: 11 } },
                        title: { display: true, text: 'Loss', color: '#f1f5f9', font: { size: 12, weight: 'bold' } },
                        grid: { color: 'rgba(99, 102, 241, 0.1)' }
                    }
                }
            }
        });
    }

    createAccuracyChart(result) {
        const ctx = document.getElementById('accuracyChart').getContext('2d');
        const labels = Array.from({length: result.without_threading.epoch_accuracies.length}, (_, i) => `Epoch ${i+1}`);
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Without Threading',
                        data: result.without_threading.epoch_accuracies,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.4,
                        borderWidth: 2
                    },
                    {
                        label: 'With Threading',
                        data: result.with_threading.epoch_accuracies,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4,
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: { 
                    legend: { position: 'top', labels: { color: '#f1f5f9', font: { size: 12, weight: 'bold' } } },
                    title: { display: true, text: 'Training Accuracy Comparison', color: '#f1f5f9', font: { size: 14, weight: 'bold' } }
                },
                scales: { 
                    x: { 
                        ticks: { color: '#f1f5f9', font: { size: 11 } },
                        title: { display: true, text: 'Epochs', color: '#f1f5f9', font: { size: 12, weight: 'bold' } },
                        grid: { color: 'rgba(99, 102, 241, 0.1)' }
                    },
                    y: { 
                        min: 0, 
                        max: 100,
                        ticks: { color: '#f1f5f9', font: { size: 11 } },
                        title: { display: true, text: 'Accuracy (%)', color: '#f1f5f9', font: { size: 12, weight: 'bold' } },
                        grid: { color: 'rgba(99, 102, 241, 0.1)' }
                    }
                }
            }
        });
    }

    createBatchTimeChart(result) {
        const ctx = document.getElementById('batchTimeChart').getContext('2d');
        const maxBatches = Math.min(100, result.without_threading.batch_times.length);
        const labels = Array.from({length: maxBatches}, (_, i) => `Batch ${i+1}`);
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Without Threading',
                        data: result.without_threading.batch_times.slice(0, 100),
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.2,
                        borderWidth: 2
                    },
                    {
                        label: 'With Threading',
                        data: result.with_threading.batch_times.slice(0, 100),
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.2,
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: { 
                    legend: { position: 'top', labels: { color: '#f1f5f9', font: { size: 12, weight: 'bold' } } },
                    title: { display: true, text: 'Batch Execution Time (First 100 Batches)', color: '#f1f5f9', font: { size: 14, weight: 'bold' } }
                },
                scales: { 
                    x: { 
                        ticks: { color: '#f1f5f9', font: { size: 11 } },
                        title: { display: true, text: 'Batch Number', color: '#f1f5f9', font: { size: 12, weight: 'bold' } },
                        grid: { color: 'rgba(99, 102, 241, 0.1)' }
                    },
                    y: { 
                        ticks: { color: '#f1f5f9', font: { size: 11 } },
                        title: { display: true, text: 'Time (seconds)', color: '#f1f5f9', font: { size: 12, weight: 'bold' } },
                        grid: { color: 'rgba(99, 102, 241, 0.1)' }
                    }
                }
            }
        });
    }

    createTotalTimeChart(result) {
        const ctx = document.getElementById('totalTimeChart').getContext('2d');
        
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Without Threading', 'With Threading'],
                datasets: [{
                    label: 'Total Training Time (seconds)',
                    data: [result.without_threading.total_time, result.with_threading.total_time],
                    backgroundColor: ['#ef4444', '#10b981'],
                    borderRadius: 8,
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: { 
                    legend: { display: false },
                    title: { display: true, text: 'Total Time Comparison', color: '#f1f5f9', font: { size: 14, weight: 'bold' } }
                },
                scales: { 
                    x: { 
                        ticks: { color: '#f1f5f9', font: { size: 12, weight: 'bold' } },
                        grid: { display: false }
                    },
                    y: { 
                        beginAtZero: true,
                        ticks: { color: '#f1f5f9', font: { size: 11 } },
                        title: { display: true, text: 'Time (seconds)', color: '#f1f5f9', font: { size: 12, weight: 'bold' } },
                        grid: { color: 'rgba(99, 102, 241, 0.1)' }
                    }
                }
            }
        });
    }
}