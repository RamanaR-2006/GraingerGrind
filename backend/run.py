from app import create_app, socketio

# run app
app = create_app()

if __name__ == "__main__":
    print("Starting GraingerGrind backend on http://localhost:5001")
    socketio.run(app, debug=True, host='localhost', port=5001, allow_unsafe_werkzeug=True)