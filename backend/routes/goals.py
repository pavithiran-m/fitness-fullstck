from flask import Blueprint, request, jsonify
from extensions import db
from models import Goal
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

goals_bp = Blueprint('goals', __name__)

@goals_bp.route('/', methods=['GET'])
@jwt_required()
def get_goals():
    user_id = int(get_jwt_identity())
    goals = Goal.query.filter_by(user_id=user_id).order_by(Goal.created_at.desc()).all()
    return jsonify([goal_to_dict(g) for g in goals])

@goals_bp.route('/', methods=['POST'])
@jwt_required()
def create_goal():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    goal = Goal(
        user_id=user_id,
        type=data.get('type', 'other'),
        title=data['title'],
        target_value=data.get('target_value', 0),
        current_value=data.get('current_value', 0),
        unit=data.get('unit', ''),
        deadline=datetime.fromisoformat(data['deadline']) if data.get('deadline') else None
    )
    db.session.add(goal)
    db.session.commit()
    return jsonify(goal_to_dict(goal)), 201

@goals_bp.route('/<int:goal_id>', methods=['PUT'])
@jwt_required()
def update_goal(goal_id):
    user_id = int(get_jwt_identity())
    goal = Goal.query.filter_by(id=goal_id, user_id=user_id).first_or_404()
    data = request.get_json()
    if 'current_value' in data:
        goal.current_value = data['current_value']
    if 'completed' in data:
        goal.completed = data['completed']
    if goal.current_value >= goal.target_value:
        goal.completed = True
    db.session.commit()
    return jsonify(goal_to_dict(goal))

@goals_bp.route('/<int:goal_id>', methods=['DELETE'])
@jwt_required()
def delete_goal(goal_id):
    user_id = int(get_jwt_identity())
    goal = Goal.query.filter_by(id=goal_id, user_id=user_id).first_or_404()
    db.session.delete(goal)
    db.session.commit()
    return jsonify({'message': 'Deleted'})

def goal_to_dict(g):
    progress = round((g.current_value / g.target_value * 100), 1) if g.target_value else 0
    return {
        'id': g.id, 'type': g.type, 'title': g.title,
        'target_value': g.target_value, 'current_value': g.current_value,
        'unit': g.unit, 'completed': g.completed, 'progress': min(progress, 100),
        'deadline': g.deadline.isoformat() if g.deadline else None,
        'created_at': g.created_at.isoformat() if g.created_at else None
    }
