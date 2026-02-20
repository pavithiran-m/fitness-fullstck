from flask import Blueprint, request, jsonify
from extensions import db
from models import Activity
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

activities_bp = Blueprint('activities', __name__)

ACTIVITY_CALORIE_RATES = {
    'running': 8.5, 'walking': 4.0, 'cycling': 6.0,
    'swimming': 7.0, 'gym': 5.5, 'yoga': 3.0,
    'hiking': 5.5, 'dancing': 4.5, 'other': 5.0
}

@activities_bp.route('/', methods=['GET'])
@jwt_required()
def get_activities():
    user_id = int(get_jwt_identity())
    activities = Activity.query.filter_by(user_id=user_id).order_by(Activity.date.desc()).all()
    return jsonify([act_to_dict(a) for a in activities])

@activities_bp.route('/', methods=['POST'])
@jwt_required()
def create_activity():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    act_type = data.get('type', 'other').lower()
    duration = data.get('duration', 0)
    weight = 70  # default weight in kg
    rate = ACTIVITY_CALORIE_RATES.get(act_type, 5.0)
    auto_calories = round((rate * weight * duration) / 60, 1)
    activity = Activity(
        user_id=user_id,
        type=data['type'],
        duration=duration,
        distance=data.get('distance'),
        calories=data.get('calories') or auto_calories,
        pace=data.get('pace'),
        heart_rate=data.get('heart_rate'),
        notes=data.get('notes', ''),
        date=datetime.fromisoformat(data['date']) if data.get('date') else datetime.utcnow()
    )
    db.session.add(activity)
    db.session.commit()
    return jsonify(act_to_dict(activity)), 201

@activities_bp.route('/<int:activity_id>', methods=['DELETE'])
@jwt_required()
def delete_activity(activity_id):
    user_id = int(get_jwt_identity())
    activity = Activity.query.filter_by(id=activity_id, user_id=user_id).first_or_404()
    db.session.delete(activity)
    db.session.commit()
    return jsonify({'message': 'Deleted'})

@activities_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_stats():
    user_id = int(get_jwt_identity())
    activities = Activity.query.filter_by(user_id=user_id).all()
    total_cal = sum(a.calories or 0 for a in activities)
    total_dist = sum(a.distance or 0 for a in activities)
    total_dur = sum(a.duration or 0 for a in activities)
    return jsonify({
        'total_activities': len(activities),
        'total_calories': round(total_cal, 1),
        'total_distance': round(total_dist, 1),
        'total_duration': round(total_dur, 1)
    })

def act_to_dict(a):
    return {
        'id': a.id, 'type': a.type, 'duration': a.duration,
        'distance': a.distance, 'calories': a.calories,
        'pace': a.pace, 'heart_rate': a.heart_rate,
        'notes': a.notes, 'date': a.date.isoformat() if a.date else None
    }
