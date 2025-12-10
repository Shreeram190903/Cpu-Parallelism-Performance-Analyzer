"""Application configuration settings"""

# Dataset settings
DATASET_ROOT = "./data"
SUBSET_SIZE = 5000
BATCH_SIZE_MIN = 128

# Training settings
LEARNING_RATE = 0.1
MOMENTUM = 0.9
NUM_EPOCHS_DEFAULT = 2

# Threading settings
ENABLE_THREADING_DEFAULT = True

# Flask settings
FLASK_HOST = "0.0.0.0"
FLASK_PORT = 5000
FLASK_DEBUG = False  # Changed from True to False to prevent module reloading

# Normalization stats for CIFAR-10
CIFAR10_MEAN = (0.4914, 0.4822, 0.4465)
CIFAR10_STD = (0.2023, 0.1994, 0.2010)
