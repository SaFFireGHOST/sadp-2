"""
Student Controller - Presentation Layer
Routes for student operations (NO business logic here - just routing)
"""

from flask import Blueprint, request, jsonify
from functools import wraps
from services import auth_service, student_service

student_bp = Blueprint('student', __name__, url_prefix='/api/student')


def require_student_auth(f):
    """Decorator to require student authentication"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({
                'success': False,
                'message': 'Missing or invalid authorization header'
            }), 401
        
        token = auth_header.split(' ')[1]
        payload = auth_service.decode_jwt_token(token)
        
        if not payload:
            return jsonify({
                'success': False,
                'message': 'Invalid or expired token'
            }), 401
        
        if payload.get('role') != 'student':
            return jsonify({
                'success': False,
                'message': 'Access denied. Student role required.'
            }), 403
        
        # Add user info to request context
        request.user = payload
        return f(*args, **kwargs)
    
    return decorated_function


@student_bp.route('/profile', methods=['GET'])
@require_student_auth
def get_profile():
    """
    Get Student Profile
    GET /api/student/profile
    """
    student_id = request.user['user_id']
    result = student_service.get_student_profile(student_id)
    
    if result['success']:
        return jsonify(result), 200
    else:
        return jsonify(result), 404


@student_bp.route('/skills', methods=['GET'])
@require_student_auth
def get_skills():
    """
    Get Student Skills
    GET /api/student/skills
    """
    student_id = request.user['user_id']
    result = student_service.get_skills(student_id)
    return jsonify(result), 200


@student_bp.route('/skills', methods=['POST'])
@require_student_auth
def add_skill():
    """
    Add a Skill to Student Profile (F8)
    POST /api/student/skills
    Body: { name, proficiency, evidence, certificate_id }
    """
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['name', 'proficiency', 'evidence', 'certificate_id']
    for field in required_fields:
        if not data.get(field):
            return jsonify({
                'success': False,
                'message': f'Missing required field: {field}'
            }), 400
    
    student_id = request.user['user_id']
    
    # Delegate to service layer
    result = student_service.add_skill(
        student_id=student_id,
        skill_name=data['name'],
        proficiency=data['proficiency'],
        evidence=data['evidence'],
        certificate_id=data['certificate_id']
    )
    
    if result['success']:
        return jsonify(result), 201
    else:
        return jsonify(result), 400
@student_bp.route('/privacy', methods=['GET'])
@require_student_auth
def get_privacy():
    """
    Get Privacy Settings (F9)
    GET /api/student/privacy
    """
    student_id = request.user['user_id']
    result = student_service.get_privacy_settings(student_id)
    return jsonify(result), 200


@student_bp.route('/privacy', methods=['PUT'])
@require_student_auth
def update_privacy():
    """
    Update Privacy Settings (F9)
    PUT /api/student/privacy
    Body: { shareWithIndustry, shareWithInstitution }
    """
    data = request.get_json()
    
    # Get values with defaults
    share_with_industry = data.get('shareWithIndustry', False)
    share_with_institution = data.get('shareWithInstitution', False)
    
    student_id = request.user['user_id']
    
    # Delegate to service layer
    result = student_service.update_privacy_settings(
        student_id=student_id,
        share_with_industry=share_with_industry,
        share_with_institution=share_with_institution
    )
    
    if result['success']:
        return jsonify(result), 200
    else:
        return jsonify(result), 400


@student_bp.route('/recommendations', methods=['GET'])
@require_student_auth
def get_recommendations():
    """
    Get Job/Training Recommendations
    GET /api/student/recommendations
    """
    student_id = request.user['user_id']
    result = student_service.get_recommendations(student_id)
    return jsonify(result), 200


@student_bp.route('/apply', methods=['POST'])
@require_student_auth
def apply_for_job():
    """
    Apply for a Job/Training
    POST /api/student/apply
    Body: { jobId }
    """
    data = request.get_json()
    job_id = data.get('jobId')
    
    if not job_id:
        return jsonify({
            'success': False,
            'message': 'Missing job ID'
        }), 400
        
    student_id = request.user['user_id']
    result = student_service.apply_for_job(student_id, job_id)
    return jsonify(result), 200
