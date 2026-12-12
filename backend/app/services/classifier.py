from pathlib import Path
import numpy as np
import onnxruntime as ort
from PIL import Image

LABELS = ["Cardboard", "Glass", "Metal", "Paper", "Plastic", "Trash"]
MODEL = Path(__file__).resolve().parents[2] / "model" / "waste.onnx"
options = ort.SessionOptions()
options.intra_op_num_threads = 2
session = ort.InferenceSession(str(MODEL), options, providers=["CPUExecutionProvider"])


def classify(image):
    pixels = np.asarray(image.convert("RGB").resize((224, 224), Image.Resampling.BILINEAR), dtype=np.float32)
    normalized = (pixels / 255 - np.array([.485,.456,.406], dtype=np.float32)) / np.array([.229,.224,.225], dtype=np.float32)
    scores = session.run(["scores"], {"image": normalized.transpose(2,0,1)[None]})[0][0]
    best = int(scores.argmax())
    return LABELS[best], float(scores[best])
