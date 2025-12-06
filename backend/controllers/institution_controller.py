"""
Institution Controller - Presentation Layer
Routes for Institution dashboard and verification workflow
"""

from flask import Blueprint, jsonify, request
from services import institution_service

institution_bp = Blueprint('institution', __name__, url_prefix='/api/institution')


@institution_bp.route('/dashboard', methods=['GET'])
def get_dashboard():
    """
    Institution Dashboard Stats
    GET /api/institution/dashboard
    """
    # For demo, we use a query param for institution_id
    # In production, this would come from JWT
    institution_id = request.args.get('institution_id', 'demo_institution')
    
    result = institution_service.get_dashboard_stats(institution_id)
    return jsonify(result), 200


@institution_bp.route('/verifications', methods=['GET'])
def get_verifications():
    """
    Get Pending Verifications
    GET /api/institution/verifications
    """
    # In a real app, we would check if the user is an institution
    # For now, we assume the caller is authorized
    
    result = institution_service.get_pending_verifications()
    return jsonify(result), 200


@institution_bp.route('/verifications', methods=['PUT'])
def verify_claim():
    """
    Verify or Reject a Skill Claim
    PUT /api/institution/verifications
    Body: { student_id, skill_name, action }
    """
    data = request.get_json()
    
    if not data.get('student_id') or not data.get('skill_name') or not data.get('action'):
        return jsonify({
            'success': False,
            'message': 'Missing required fields'
        }), 400
        
    result = institution_service.verify_skill_claim(
        student_id=data['student_id'],
        skill_name=data['skill_name'],
        action=data['action']
    )
    
    if result['success']:
        return jsonify(result), 200
    else:
        return jsonify(result), 400


@institution_bp.route('/students', methods=['GET'])
def get_students():
    """
    Get Institution Students (DUMMY)
    GET /api/institution/students
    """
    return jsonify({
        'success': True,
        'message': 'Coming Soon - Student management feature under development'
    }), 200


@institution_bp.route('/certificates', methods=['GET'])
def get_certificates():
    """
    Get Issued Certificates (DUMMY)
    GET /api/institution/certificates
    """
    return jsonify({
        'success': True,
        'message': 'Coming Soon - Certificate management feature under development'
    }), 200


# ========== Course Management ==========

@institution_bp.route('/courses', methods=['GET'])
def list_courses():
    """
    List all courses for the institution
    GET /api/institution/courses
    """
    # For demo, we use a query param for institution_id
    # In production, this would come from JWT
    institution_id = request.args.get('institution_id', 'demo_institution')
    result = institution_service.get_courses(institution_id)
    return jsonify(result), 200


@institution_bp.route('/courses', methods=['POST'])
def add_course():
    """
    Add a new course
    POST /api/institution/courses
    Body: { institution_id, title, description, skills_taught }
    """
    data = request.get_json()
    
    required = ['institution_id', 'title', 'description', 'skills_taught']
    for field in required:
        if not data.get(field):
            return jsonify({'success': False, 'message': f'Missing: {field}'}), 400
    
    result = institution_service.add_course(
        data['institution_id'],
        data['title'],
        data['description'],
        data['skills_taught']
    )
    
    return jsonify(result), 201 if result['success'] else 400


# ========== Certificate Issuance ==========

@institution_bp.route('/issue-certificate', methods=['POST'])
def issue_certificate():
    """
    Issue a certificate to a student
    POST /api/institution/issue-certificate
    Body: { institution_id, student_email, course_name, skill_name }
    """
    data = request.get_json()
    
    required = ['institution_id', 'student_email', 'course_name', 'skill_name']
    for field in required:
        if not data.get(field):
            return jsonify({'success': False, 'message': f'Missing: {field}'}), 400
    
    result = institution_service.issue_certificate(
        data['institution_id'],
        data['student_email'],
        data['course_name'],
        data['skill_name']
    )
    
    return jsonify(result), 201 if result['success'] else 400


@institution_bp.route('/issued-certificates', methods=['GET'])
def list_issued_certificates():
    """
    List all certificates issued by the institution
    GET /api/institution/issued-certificates
    """
    institution_id = request.args.get('institution_id', 'demo_institution')
    result = institution_service.get_certificates(institution_id)
    return jsonify(result), 200
