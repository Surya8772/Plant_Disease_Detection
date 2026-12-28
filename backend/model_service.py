"""Plant leaf disease inference, image validation, and treatment guidance."""

import io
import threading
from typing import Any, Optional

import numpy as np
from PIL import Image, UnidentifiedImageError

from backend import config

# Exact ASCII-sorted class order produced by Keras flow_from_directory in cnn_train.py
CLASS_NAMES: list[str] = [
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Potato___healthy",
    "Tomato___Bacterial_spot",
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Tomato___Leaf_Mold",
    "Tomato___healthy",
]

DISEASE_INFO: dict[str, dict[str, str]] = {
    "Potato___Early_blight": {
        "display_name": "Potato Early Blight",
        "crop": "Potato",
        "severity": "moderate",
        "cause": "Fungal pathogen Alternaria solani thriving in warm, humid conditions.",
        "treatment": "Remove infected lower leaves; apply copper-based fungicide or neem oil spray every 7-10 days.",
        "prevention": "Rotate crops every 2-3 years, mulch soil to reduce splash, and water at the base.",
    },
    "Potato___Late_blight": {
        "display_name": "Potato Late Blight",
        "crop": "Potato",
        "severity": "high",
        "cause": "Oomycete Phytophthora infestans spreading rapidly in cool, wet weather.",
        "treatment": "Prune and destroy infected foliage immediately; apply targeted fungicide (e.g., mancozeb or metalaxyl).",
        "prevention": "Use certified disease-free seed tubers, improve field drainage, and avoid overhead irrigation.",
    },
    "Potato___healthy": {
        "display_name": "Healthy Potato Leaf",
        "crop": "Potato",
        "severity": "healthy",
        "cause": "No disease symptoms detected.",
        "treatment": "No treatment required. Continue balanced nutrition and regular scouting.",
        "prevention": "Maintain consistent watering, hilling, and preventive crop rotation.",
    },
    "Tomato___Bacterial_spot": {
        "display_name": "Tomato Bacterial Spot",
        "crop": "Tomato",
        "severity": "moderate",
        "cause": "Xanthomonas bacteria spread by rain splash, tools, and infected transplants.",
        "treatment": "Remove heavily spotted leaves; apply fixed copper bactericide early in the morning.",
        "prevention": "Sanitize pruning tools, use drip irrigation, and avoid working in wet foliage.",
    },
    "Tomato___Early_blight": {
        "display_name": "Tomato Early Blight",
        "crop": "Tomato",
        "severity": "moderate",
        "cause": "Fungal infection (Alternaria solani) causing concentric target-ring lesions.",
        "treatment": "Prune affected lower leaves and apply bio-fungicide (Bacillus subtilis) or copper spray.",
        "prevention": "Stake plants for airflow, mulch soil, and rotate away from solanaceous crops.",
    },
    "Tomato___Late_blight": {
        "display_name": "Tomato Late Blight",
        "crop": "Tomato",
        "severity": "high",
        "cause": "Phytophthora infestans causing water-soaked dark lesions and white mold under leaves.",
        "treatment": "Isolate and remove severely infected plants; apply recommended late-blight fungicide promptly.",
        "prevention": "Space plants for ventilation, avoid evening overhead watering, and monitor cool wet forecasts.",
    },
    "Tomato___Leaf_Mold": {
        "display_name": "Tomato Leaf Mold",
        "crop": "Tomato",
        "severity": "moderate",
        "cause": "Fungus Passalora fulva favored by high humidity (>85%) and poor air circulation.",
        "treatment": "Increase greenhouse/canopy ventilation, remove affected leaves, and apply sulfur or copper fungicide.",
        "prevention": "Reduce humidity, prune dense suckers, and choose resistant tomato varieties.",
    },
    "Tomato___healthy": {
        "display_name": "Healthy Tomato Leaf",
        "crop": "Tomato",
        "severity": "healthy",
        "cause": "No disease symptoms detected.",
        "treatment": "No treatment needed. Keep up regular watering and balanced fertilization.",
        "prevention": "Continue mulching, pruning lower leaves for airflow, and weekly leaf checks.",
    },
}


class ImageValidationError(ValueError):
    """Raised when an uploaded image fails size, format, or safety checks."""


_model_lock = threading.Lock()
_cached_model: Any = None


def get_model() -> Any:
    """Lazily load and cache the Keras plant disease model (with Keras 3 -> Keras 2 H5 compatibility)."""
    global _cached_model
    if _cached_model is None:
        with _model_lock:
            if _cached_model is None:
                import json
                import shutil
                import tempfile
                import h5py
                import tensorflow as tf

                class _CompatInputLayer(tf.keras.layers.InputLayer):
                    @classmethod
                    def from_config(cls, layer_config):
                        cfg = dict(layer_config)
                        if "batch_shape" in cfg and "batch_input_shape" not in cfg:
                            cfg["batch_input_shape"] = cfg.pop("batch_shape")
                        cfg.pop("optional", None)
                        return super().from_config(cfg)

                custom_objects = {"InputLayer": _CompatInputLayer}
                try:
                    _cached_model = tf.keras.models.load_model(
                        str(config.MODEL_PATH),
                        custom_objects=custom_objects,
                        compile=False,
                    )
                except (TypeError, ValueError):
                    # Fallback: normalize Keras 3 model_config attributes in a temp H5 copy for TF 2.12
                    def _normalize_obj(obj: Any) -> Any:
                        if isinstance(obj, dict):
                            if obj.get("class_name") == "DTypePolicy" and isinstance(obj.get("config"), dict):
                                return obj["config"].get("name", "float32")
                            out = {}
                            for k, v in obj.items():
                                if k == "batch_shape" and "batch_input_shape" not in obj:
                                    out["batch_input_shape"] = v
                                elif k in ("optional", "synchronized"):
                                    continue
                                else:
                                    out[k] = _normalize_obj(v)
                            return out
                        if isinstance(obj, list):
                            return [_normalize_obj(item) for item in obj]
                        return obj

                    with tempfile.NamedTemporaryFile(suffix=".h5", delete=False) as tmp:
                        tmp_path = tmp.name
                    shutil.copy2(str(config.MODEL_PATH), tmp_path)
                    with h5py.File(tmp_path, "r+") as f:
                        raw_cfg = f.attrs.get("model_config")
                        if raw_cfg is not None:
                            cfg_str = raw_cfg.decode("utf-8") if isinstance(raw_cfg, bytes) else str(raw_cfg)
                            normalized = _normalize_obj(json.loads(cfg_str))
                            f.attrs["model_config"] = json.dumps(normalized).encode("utf-8")
                    _cached_model = tf.keras.models.load_model(
                        tmp_path,
                        custom_objects=custom_objects,
                        compile=False,
                    )
    return _cached_model


def preprocess_image_bytes(image_bytes: bytes) -> np.ndarray:
    """Validate and preprocess uploaded image bytes into a (1, 128, 128, 3) float32 tensor."""
    if not image_bytes:
        raise ImageValidationError("Uploaded file is empty.")
    if len(image_bytes) > config.MAX_UPLOAD_BYTES:
        raise ImageValidationError("Image exceeds maximum allowed size of 10 MB.")

    Image.MAX_IMAGE_PIXELS = config.MAX_IMAGE_PIXELS
    try:
        with Image.open(io.BytesIO(image_bytes)) as img:
            img.verify()
        with Image.open(io.BytesIO(image_bytes)) as img:
            rgb = img.convert("RGB").resize((128, 128))
            arr = np.asarray(rgb, dtype=np.float32) / 255.0
            return np.expand_dims(arr, axis=0)
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError) as exc:
        raise ImageValidationError("Invalid or unsupported image file.") from exc


def predict_leaf(image_bytes: bytes, model: Optional[Any] = None) -> dict[str, Any]:
    """Run disease classification on validated leaf image bytes."""
    tensor = preprocess_image_bytes(image_bytes)
    active_model = model if model is not None else get_model()
    raw_preds = np.asarray(active_model.predict(tensor, verbose=0))[0]

    sorted_indices = np.argsort(raw_preds)[::-1]
    top_idx = int(sorted_indices[0])
    top_class = CLASS_NAMES[top_idx]
    confidence = round(float(raw_preds[top_idx]) * 100.0, 2)

    top_predictions = [
        {
            "class_name": CLASS_NAMES[int(idx)],
            "display_name": DISEASE_INFO[CLASS_NAMES[int(idx)]]["display_name"],
            "confidence": round(float(raw_preds[int(idx)]) * 100.0, 2),
            "severity": DISEASE_INFO[CLASS_NAMES[int(idx)]]["severity"],
        }
        for idx in sorted_indices[:4]
    ]

    return {
        "class_name": top_class,
        "confidence": confidence,
        "info": DISEASE_INFO[top_class],
        "top_predictions": top_predictions,
    }
