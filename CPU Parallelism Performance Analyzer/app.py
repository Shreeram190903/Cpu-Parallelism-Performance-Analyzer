"""Flask web application for threading comparison"""
from flask import Flask, render_template, request, jsonify
import threading
from data import get_train_loader
from core import run_comparison_experiment
import config

app = Flask(__name__)

# Global progress tracking
progress_lock = threading.Lock()
progress_data = {
    "without_threading": {"percent": 0, "epoch": 0, "batch": 0},
    "with_threading": {"percent": 0, "epoch": 0, "batch": 0}
}


@app.route("/api/progress", methods=["GET"])
def get_progress():
    """Get current progress updates as JSON"""
    with progress_lock:
        return jsonify({
            "without_threading": progress_data["without_threading"],
            "with_threading": progress_data["with_threading"]
        })


@app.route("/api/train", methods=["POST"])
def api_train():
    """API endpoint for asynchronous training"""
    try:
        model_name = request.json.get("model", "mlp")
        epochs = int(request.json.get("epochs", 2))
        batch_size = int(request.json.get("batch_size", 64))
        
        # Minimum batch size for threading benefits
        batch_size = max(batch_size, config.BATCH_SIZE_MIN)
        
        print(f"Running with Model={model_name}, Batch Size={batch_size}, Epochs={epochs}")
        
        # Clear progress data
        with progress_lock:
            for key in progress_data:
                progress_data[key] = {"percent": 0, "epoch": 0, "batch": 0}
        
        # Get training data (downloads on first run only)
        train_loader = get_train_loader(batch_size)
        
        # Run comparison experiment
        result = run_comparison_experiment(
            model_name, epochs, batch_size, train_loader, progress_data, progress_lock
        )
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/", methods=["GET"])
def index():
    return render_template("index.html")


if __name__ == "__main__":
    app.run(
        host=config.FLASK_HOST,
        port=config.FLASK_PORT,
        debug=False  # Disable debug mode to prevent module reloading
    )