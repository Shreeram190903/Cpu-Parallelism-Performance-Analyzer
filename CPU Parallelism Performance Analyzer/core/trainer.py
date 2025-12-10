"""Training logic for threading comparison"""
import time
import os
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from tqdm import tqdm
from core.models import get_model
import config


def run_experiment(model_name: str, use_threading: bool, epochs: int, batch_size: int, 
                   train_loader: DataLoader, progress_callback=None):
    """Run a single experiment with or without threading"""
    threading_str = "WITH threading" if use_threading else "WITHOUT threading"
    
    # Configure threading with optimizations
    if use_threading:
        num_threads = max(1, os.cpu_count() or 1)
        # Reduce threads for very expensive models to avoid overhead
        if model_name.lower() == "resnet":
            num_threads = max(1, num_threads // 2)  # Use half threads for ResNet
        torch.set_num_threads(num_threads)
        print(f"[{threading_str}] Using {num_threads} threads")
    else:
        num_threads = 1
        torch.set_num_threads(1)
        print(f"[{threading_str}] Using 1 thread (single-threaded)")

    device = torch.device("cpu")
    model = get_model(model_name).to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.SGD(model.parameters(), lr=config.LEARNING_RATE, momentum=config.MOMENTUM)

    epoch_losses = []
    epoch_accuracies = []
    batch_times = []
    start_time = time.time()
    
    for epoch in range(epochs):
        model.train()
        running_loss = 0.0
        correct = 0
        total = 0
        batch_count = 0

        pbar = tqdm(train_loader, desc=f"Epoch {epoch+1}/{epochs} [{threading_str}]", 
                   leave=True, disable=False)
        
        for batch_idx, (inputs, targets) in enumerate(pbar):
            batch_start = time.time()
            inputs, targets = inputs.to(device), targets.to(device)

            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, targets)
            loss.backward()
            optimizer.step()

            batch_end = time.time()
            batch_times.append(batch_end - batch_start)

            running_loss += loss.item()
            _, predicted = outputs.max(1)
            total += targets.size(0)
            correct += predicted.eq(targets).sum().item()
            batch_count += 1

            # Update progress
            total_processed = epoch * len(train_loader) + batch_count
            total_batches_expected = len(train_loader) * epochs
            progress_percent = min(99, int((total_processed / total_batches_expected) * 100))
            
            if progress_callback:
                progress_callback({
                    "percent": progress_percent,
                    "epoch": epoch + 1,
                    "batch": batch_count
                })

        pbar.close()
        
        avg_loss = running_loss / batch_count if batch_count > 0 else 0
        accuracy = 100.0 * correct / total if total > 0 else 0.0
        epoch_losses.append(avg_loss)
        epoch_accuracies.append(accuracy)

    end_time = time.time()
    total_time = end_time - start_time

    return {
        "model_name": model_name,
        "use_threading": use_threading,
        "num_threads": num_threads,
        "epochs": len(epoch_losses),
        "batch_size": batch_size,
        "total_time": total_time,
        "epoch_losses": epoch_losses,
        "epoch_accuracies": epoch_accuracies,
        "batch_times": batch_times,
    }


def run_comparison_experiment(model_name: str, epochs: int, batch_size: int, 
                             train_loader: DataLoader, progress_data: dict, progress_lock):
    """Run comparison experiments with and without threading"""
    print(f"\n{'='*60}")
    print(f"Starting comparison: Model={model_name}, Epochs={epochs}, Batch={batch_size}")
    print(f"{'='*60}\n")
    
    def make_progress_callback(progress_id):
        def callback(progress_info):
            with progress_lock:
                progress_data[progress_id].update(progress_info)
        return callback
    
    # Phase 1: WITH threading
    print(f"\n{'='*40}")
    print(f"PHASE 1: Running WITH Threading")
    print(f"{'='*40}\n")
    result_with_threading = run_experiment(
        model_name, True, epochs, batch_size, train_loader,
        make_progress_callback("with_threading")
    )
    
    # Phase 2: WITHOUT threading
    print(f"\n{'='*40}")
    print(f"PHASE 2: Running WITHOUT Threading")
    print(f"{'='*40}\n")
    result_without_threading = run_experiment(
        model_name, False, epochs, batch_size, train_loader,
        make_progress_callback("without_threading")
    )
    
    speedup = result_without_threading["total_time"] / max(result_with_threading["total_time"], 0.001)
    
    print(f"\n{'='*60}")
    print(f"FINAL RESULTS:")
    print(f"  With Threading: {result_with_threading['total_time']:.2f}s ({result_with_threading['num_threads']} threads)")
    print(f"  Without Threading: {result_without_threading['total_time']:.2f}s")
    print(f"  Speedup: {speedup:.2f}x")
    print(f"{'='*60}\n")
    
    return {
        "without_threading": result_without_threading,
        "with_threading": result_with_threading,
        "speedup": speedup,
    }