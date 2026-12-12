# SmartBin | Six-class image classifier

[Try classification on your device](https://rohitxengineer.github.io/smartbin-rbac-system/#/detect). Select a clear picture of a single item. The browser downloads an ONNX classifier on first use. The Pages demo keeps photos on the device and uses sample sign-in. Camera and upload inference use the same weights.

## Validation

The MobileNetV3 Small backbone uses torchvision weights. A class-balanced logistic regression head was fitted to 2,021 images from the [Kaggle garbage classification dataset, version 1](https://www.kaggle.com/datasets/endofnight17j03/garbage-classification), listed as MIT by the uploader. The source images are excluded from this repository. One stratified fold with identical difference hashes grouped together held out 506 images. Accuracy was 87.15% and macro F1 was 0.852. See [per-class metrics and confusion matrix](backend/model/evaluation.json). Similar backgrounds and near-duplicates can bias this split. No independent field validation has been performed.

The six labels are cardboard, glass, metal, paper, plastic and trash. Unsupported items can score highly. The model score is not a calibrated probability. Consult your local waste service for disposal instructions.

## Reproduce

Use Python 3.13, torch 2.6, torchvision 0.21, scikit-learn 1.9, Pillow, numpy, onnx 1.19 and onnxruntime. Download the original Kaggle ZIP and [MobileNet checkpoint](https://download.pytorch.org/models/mobilenet_v3_small-047dcff4.pth). The training script checks both hashes.

~~~sh
python training/train.py waste.zip mobile.pth backend/model
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --port 8008
~~~

The full API also needs MongoDB and private authentication settings. Keep it on a private development network until user isolation and retention have been reviewed. For local React development run npm ci and npm run dev in frontend. Build the on-device version with npm run build:device.

## Server deployment

Use the root Dockerfile and a separate MongoDB database with TLS. Supply MONGO_URI and JWT_SECRET_KEY through the host. Render checks /ready for database access. Anonymous uploads are classified without recording them. Authenticated requests store class, score, dimensions and timestamp under the signed-in owner's ID. No image bytes are stored in MongoDB. Existing unowned scans stay outside the scoped history. Self-service registration is restricted to regular users. The server build sends images to the API, unlike the browser-only Pages site.
