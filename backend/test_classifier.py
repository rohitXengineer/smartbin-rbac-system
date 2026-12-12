from PIL import Image
from app.services.classifier import classify, LABELS
from app.utils.image_utils import validate_image
import unittest

class Inference(unittest.TestCase):
    def test_repeat(self):
        image = Image.new("RGB",(200,200),"white")
        label, score = classify(image)
        self.assertIn(label,LABELS)
        self.assertTrue(0 <= score <= 1)
        self.assertEqual((label,score),classify(image))

    def test_invalid(self):
        with self.assertRaises(ValueError):
            validate_image(b"not a photo")
