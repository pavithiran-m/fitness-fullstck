from flask import Blueprint, request, jsonify
from extensions import db
from models import WorkoutPlan
from flask_jwt_extended import jwt_required, get_jwt_identity

workouts_bp = Blueprint('workouts', __name__)

@workouts_bp.route('/predefined', methods=['GET'])
def get_predefined():
    plans = WorkoutPlan.query.filter_by(is_predefined=True).all()
    return jsonify([plan_to_dict(p) for p in plans])

@workouts_bp.route('/my', methods=['GET'])
@jwt_required()
def get_my_plans():
    user_id = int(get_jwt_identity())
    plans = WorkoutPlan.query.filter_by(user_id=user_id, is_predefined=False).all()
    return jsonify([plan_to_dict(p) for p in plans])

@workouts_bp.route('/', methods=['POST'])
@jwt_required()
def create_plan():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    plan = WorkoutPlan(
        user_id=user_id,
        name=data['name'],
        description=data.get('description', ''),
        level=data.get('level', 'Beginner'),
        duration_weeks=data.get('duration_weeks', 4),
        exercises=data.get('exercises', '[]'),
        is_predefined=False
    )
    db.session.add(plan)
    db.session.commit()
    return jsonify(plan_to_dict(plan)), 201

@workouts_bp.route('/<int:plan_id>', methods=['DELETE'])
@jwt_required()
def delete_plan(plan_id):
    user_id = int(get_jwt_identity())
    plan = WorkoutPlan.query.filter_by(id=plan_id, user_id=user_id).first_or_404()
    db.session.delete(plan)
    db.session.commit()
    return jsonify({'message': 'Deleted'})

def plan_to_dict(p):
    import json
    try:
        exercises = json.loads(p.exercises) if p.exercises else []
    except:
        exercises = []
    return {
        'id': p.id, 'name': p.name, 'description': p.description,
        'level': p.level, 'duration_weeks': p.duration_weeks,
        'exercises': exercises, 'is_predefined': p.is_predefined,
        'created_at': p.created_at.isoformat() if p.created_at else None
    }
