from flask import Flask
from flask_cors import CORS
from extensions import db, jwt, bcrypt
from datetime import timedelta

def create_app():
    app = Flask(__name__)
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///fitness.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = 'fitness-super-secret-key-2024'
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=7)

    db.init_app(app)
    jwt.init_app(app)
    bcrypt.init_app(app)
    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    r"^http://localhost:\\d+$",
                    r"^http://127\\.0\\.0\\.1:\\d+$",
                ]
            }
        },
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization"],
    )

    from routes.auth import auth_bp
    from routes.activities import activities_bp
    from routes.workouts import workouts_bp
    from routes.goals import goals_bp
    from routes.social import social_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(activities_bp, url_prefix='/api/activities')
    app.register_blueprint(workouts_bp, url_prefix='/api/workouts')
    app.register_blueprint(goals_bp, url_prefix='/api/goals')
    app.register_blueprint(social_bp, url_prefix='/api/social')

    with app.app_context():
        db.create_all()
        seed_data()

    return app

def seed_data():
    from models import WorkoutPlan
    if WorkoutPlan.query.filter_by(is_predefined=True).count() == 0:
        plans = [
            WorkoutPlan(name="Beginner Full Body", description="Perfect for beginners. 3 days/week full body workout.", level="Beginner", duration_weeks=4, exercises='[{"name":"Squats","sets":3,"reps":10},{"name":"Push-ups","sets":3,"reps":8},{"name":"Plank","sets":3,"duration":"30s"},{"name":"Lunges","sets":3,"reps":10}]', is_predefined=True),
            WorkoutPlan(name="Intermediate Cardio", description="Boost your endurance with this 6-week cardio plan.", level="Intermediate", duration_weeks=6, exercises='[{"name":"Running 5km","sets":1,"reps":1},{"name":"Jump Rope","sets":5,"duration":"2min"},{"name":"Burpees","sets":4,"reps":15},{"name":"Mountain Climbers","sets":4,"duration":"45s"}]', is_predefined=True),
            WorkoutPlan(name="Advanced Strength", description="Build serious muscle with this advanced program.", level="Advanced", duration_weeks=8, exercises='[{"name":"Deadlifts","sets":5,"reps":5},{"name":"Bench Press","sets":5,"reps":5},{"name":"Pull-ups","sets":4,"reps":8},{"name":"Overhead Press","sets":4,"reps":6}]', is_predefined=True),
            WorkoutPlan(name="Weight Loss Cardio", description="High-intensity plan to maximize calorie burn.", level="Intermediate", duration_weeks=8, exercises='[{"name":"HIIT Sprints","sets":10,"duration":"30s"},{"name":"Cycling","sets":1,"duration":"30min"},{"name":"Swimming","sets":1,"duration":"20min"},{"name":"Jump Rope","sets":5,"duration":"1min"}]', is_predefined=True),
        ]
        for p in plans:
            db.session.add(p)
        db.session.commit()

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
