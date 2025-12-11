from app import create_app, socketio

# run app
app = create_app()

if __name__ == "__main__":
    print("Starting GraingerGrind backend on http://127.0.0.1:5000")
    socketio.run(app, debug=True, port=5000, allow_unsafe_werkzeug=True)