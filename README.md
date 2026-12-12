# SmartBin | Waste sorting demo

Upload a sample image and explore recycling advice and role-based screens. The simulator randomly selects a label and confidence. No trained model or measured accuracy is included. Do not use predictions for disposal decisions.

## Local development

Use a disposable MongoDB database, configure JWT settings and use sample images only. Run these commands from the root in separate terminals.

~~~sh
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --port 8008 --reload
~~~

~~~sh
cd frontend
npm ci
npm run dev
~~~

Open the Vite URL. GET /api/status on port 8008 shows per-process uptime, completed request count and mean latency through response headers. The model should report demo mode and loaded=false.

## Before deployment

Verify server-side permissions on every protected operation. Browser roles control navigation only. Rotate previously shared credentials. For a real classifier, split labeled images by object and location, publish class counts and a confusion matrix, and test unfamiliar items before enabling disposal advice.
