fa25-team057/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── models.py
│   │   └── routes.py
│   ├── requirements.txt
│   └── run.py
│
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── run.md 

## Note: Used chatgpt to assist with this file


Backend Setup (Flask + SQLite + SQLAlchemy)
    1. Navigate to backend
    cd backend

    2. Create and activate virtual environment
    # Windows PowerShell
    python -m venv venv
    venv\Scripts\activate

    # Mac/Linux
    python3 -m venv venv
    source venv/bin/activate

    3. Install dependencies
    pip install -r requirements.txt

    4. Run backend server
    flask --app run.py run --debug


🟩 Frontend Setup (React + TypeScript + Tailwind 3)
    1. Navigate to frontend
    cd frontend

    2. Install dependencies
    npm install

    3. Run frontend dev server
    npm start


