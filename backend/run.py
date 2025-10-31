from app import create_app, socketio

# run app
app = create_app()

if __name__ == "__main__":
    socketio.run(app, debug=True, port=5001)