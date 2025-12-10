# CPU Parallelism Performance Analyzer

A comprehensive benchmarking tool to measure and compare the impact of CPU threading on PyTorch deep learning training performance.

## Overview

**CPU Parallelism Performance Analyzer** demonstrates how threading (CPU parallelism) affects the performance of deep learning training using PyTorch. A modern Flask web interface lets you:

- Choose between multiple models: MLP, Large CNN, and ResNet
- Set training parameters (epochs, batch size)
- Enable or disable threading (control CPU thread count)
- View detailed performance metrics and visualizations
- Compare training speed, accuracy, and loss across different configurations

## How Threading is Implemented

Instead of manually spawning Python threads, this project uses PyTorch's internal control over CPU threading:

- When threading is **disabled**, `torch.set_num_threads(1)` is used
- When threading is **enabled**, `torch.set_num_threads(N)` is used, where `N` is the number of CPU cores available

This affects how many threads are used under the hood by BLAS/linear algebra libraries during tensor operations, providing realistic insights into CPU parallelism in deep learning workloads.

## Key Features

- ⚡ Real-time training progress tracking
- 📊 Interactive performance charts and statistics
- 🎨 Modern dark theme UI with professional design
- 🔄 Sequential comparison (threading first, then single-threaded)
- 📈 Detailed metrics: loss, accuracy, batch times, total time
- 🎯 Support for multiple model architectures

## Requirements

- Python 3.8+
- CPU (integrated GPU is fine)
- Internet access for first CIFAR-10 dataset download

## Installation

```bash
pip install -r requirements.txt
```

## Running the Application

```bash
python app.py
```

Then open your browser at: `http://localhost:5000`

## Project Structure

- `app.py` – Flask app and training logic
- `templates/` – HTML templates
- `static/` – CSS styles
- `requirements.txt` – Python dependencies
- `README.md` – Project description

## For your report (ideas)

- Run experiments with:
  - MLP vs CNN
  - Threading ON vs OFF
  - Different batch sizes / epochs

- Record:
  - Total training time (seconds)
  - Accuracy per epoch
  - Number of threads used

- Discuss:
  - How increasing CPU threads affects speed
  - Diminishing returns when adding more threads
  - Relationship to Amdahl's Law and Parallel Architecture concepts
