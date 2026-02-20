from flask import Blueprint, request, jsonify
from extensions import db
from models import User, Friendship, Activity
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_

social_bp = Blueprint('social', __name__)

@social_bp.route('/users/search', methods=['GET'])
@jwt_required()
def search_users():
    user_id = int(get_jwt_identity())
    q = request.args.get('q', '')
    users = User.query.filter(
        User.username.ilike(f'%{q}%'),
        User.id != user_id
    ).limit(10).all()
    return jsonify([{'id': u.id, 'username': u.username, 'avatar': u.avatar} for u in users])

@social_bp.route('/friends', methods=['GET'])
@jwt_required()
def get_friends():
    user_id = int(get_jwt_identity())
    friendships = Friendship.query.filter(
        or_(Friendship.user_id == user_id, Friendship.friend_id == user_id),
        Friendship.status == 'accepted'
    ).all()
    friends = []
    for f in friendships:
        fid = f.friend_id if f.user_id == user_id else f.user_id
        u = User.query.get(fid)
        if u:
            act_count = Activity.query.filter_by(user_id=fid).count()
            friends.append({'id': u.id, 'username': u.username, 'avatar': u.avatar, 'activity_count': act_count})
    return jsonify(friends)

@social_bp.route('/friends/request', methods=['POST'])
@jwt_required()
def send_request():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    friend_id = data['friend_id']
    existing = Friendship.query.filter(
        or_(
            (Friendship.user_id == user_id) & (Friendship.friend_id == friend_id),
            (Friendship.user_id == friend_id) & (Friendship.friend_id == user_id)
        )
    ).first()
    if existing:
        return jsonify({'error': 'Already connected or request pending'}), 400
    f = Friendship(user_id=user_id, friend_id=friend_id, status='accepted')
    db.session.add(f)
    db.session.commit()
    return jsonify({'message': 'Friend added!'}), 201

@social_bp.route('/leaderboard', methods=['GET'])
@jwt_required()
def leaderboard():
    users = User.query.all()
    board = []
    for u in users:
        acts = Activity.query.filter_by(user_id=u.id).all()
        total_cal = sum(a.calories or 0 for a in acts)
        total_dist = sum(a.distance or 0 for a in acts)
        board.append({
            'id': u.id, 'username': u.username, 'avatar': u.avatar,
            'total_activities': len(acts),
            'total_calories': round(total_cal, 1),
            'total_distance': round(total_dist, 1)
        })
    board.sort(key=lambda x: x['total_calories'], reverse=True)
    for i, b in enumerate(board):
        b['rank'] = i + 1
    return jsonify(board[:20])

@social_bp.route('/feed', methods=['GET'])
@jwt_required()
def activity_feed():
    user_id = int(get_jwt_identity())
    friendships = Friendship.query.filter(
        or_(Friendship.user_id == user_id, Friendship.friend_id == user_id),
        Friendship.status == 'accepted'
    ).all()
    friend_ids = []
    for f in friendships:
        fid = f.friend_id if f.user_id == user_id else f.user_id
        friend_ids.append(fid)
    friend_ids.append(user_id)

    activities = Activity.query.filter(Activity.user_id.in_(friend_ids)).order_by(Activity.date.desc()).limit(20).all()
    feed = []
    for a in activities:
        u = User.query.get(a.user_id)
        feed.append({
            'id': a.id, 'username': u.username if u else '?', 'avatar': u.avatar if u else '💪',
            'type': a.type, 'duration': a.duration, 'distance': a.distance,
            'calories': a.calories, 'date': a.date.isoformat() if a.date else None,
            'is_me': a.user_id == user_id
        })
    return jsonify(feed)
