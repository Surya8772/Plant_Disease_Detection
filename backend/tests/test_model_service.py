"""Unit tests for model_service class ordering, preprocessing, and inference."""

import io
import numpy as np
from PIL import Image
import pytest

from backend.model_service import CLASS_NAMES, DISEASE_INFO, ImageValidationError, predict_leaf, preprocess_image_bytes


class _FakeModel:
    def __init__(self, target_index: int):
        self.target_index = target_index

    def predict(self, tensor, verbose=0):
        probs = np.zeros((1, len(CLASS_NAMES)), dtype=np.float32)
        probs[0, self.target_index] = 0.94
        probs[0, (self.target_index + 1) % len(CLASS_NAMES)] = 0.06
        return probs


def _make_png_bytes(width: int = 64, height: int = 64) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (width, height), color=(70, 140, 80)).save(buf, format="PNG")
    return buf.getvalue()


def test_class_names_ascii_sorted():
    assert CLASS_NAMES == sorted(CLASS_NAMES)
    assert set(CLASS_NAMES) == set(DISEASE_INFO.keys())


def test_preprocess_valid_image():
    tensor = preprocess_image_bytes(_make_png_bytes())
    assert tensor.shape == (1, 128, 128, 3)
    assert 0.0 <= float(tensor.min()) <= float(tensor.max()) <= 1.0


def test_preprocess_rejects_invalid_and_empty():
    with pytest.raises(ImageValidationError):
        preprocess_image_bytes(b"")
    with pytest.raises(ImageValidationError):
        preprocess_image_bytes(b"not-an-image")


def test_predict_leaf_returns_expected_class_and_remedy():
    idx = CLASS_NAMES.index("Potato___Late_blight")
    result = predict_leaf(_make_png_bytes(), model=_FakeModel(idx))
    assert result["class_name"] == "Potato___Late_blight"
    assert result["confidence"] == 94.0
    assert result["info"]["severity"] == "high"
    assert len(result["top_predictions"]) == 4
