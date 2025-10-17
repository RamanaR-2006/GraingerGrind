from app import create_app

# run app
app = create_app()

if __name__ == "__main__":
    app.run(debug=True, port=5001)