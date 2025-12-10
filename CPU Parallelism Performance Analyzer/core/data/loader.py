"""Data loading utilities"""
import torch
from torch.utils.data import DataLoader, Subset
from torchvision import datasets, transforms
import config

# Flag to track if dataset has been initialized
_dataset_initialized = False


def _ensure_dataset_exists():
    """Download dataset if it doesn't exist"""
    global _dataset_initialized
    
    if _dataset_initialized:
        return
    
    print("Downloading CIFAR-10 dataset...")
    try:
        transform = transforms.Compose([
            transforms.ToTensor(),
            transforms.Normalize(config.CIFAR10_MEAN, config.CIFAR10_STD)
        ])
        datasets.CIFAR10(root=config.DATASET_ROOT, train=True, download=True, transform=transform)
        print("Dataset ready!")
        _dataset_initialized = True
    except Exception as e:
        print(f"Dataset error: {e}")
        raise


def get_train_loader(batch_size: int) -> DataLoader:
    """Get training data loader with subset"""
    # Ensure dataset exists
    _ensure_dataset_exists()
    
    transform = transforms.Compose([
        transforms.ToTensor(),
        transforms.Normalize(config.CIFAR10_MEAN, config.CIFAR10_STD)
    ])
    
    train_dataset = datasets.CIFAR10(root=config.DATASET_ROOT, train=True, download=False, transform=transform)
    
    # Use subset of data for faster training
    subset_size = config.SUBSET_SIZE
    indices = torch.randperm(len(train_dataset))[:subset_size]
    train_dataset = Subset(train_dataset, indices)
    
    return DataLoader(train_dataset, batch_size=batch_size, shuffle=True, num_workers=0)